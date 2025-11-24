const fs = require('fs');
const path = require('path');
const mysql = require('mysql');
const sqlite3 = require('sqlite3').verbose();

class Database {

    constructor(opts = {}) {
        this.opts = opts;
        this.log = opts.log || console.log;
        this.type = opts.type || 'sqlite';
        this.debug = opts.debug || false;
        this.connection = null;
    }

    async connect() {
        switch (this.type) {
            case 'mysql':
                if (!this.opts.host || !this.opts.user || !this.opts.password || !this.opts.database) {
                    throw new Error('Options MySQL manquantes (host, user, password, database sont requis)');
                }
                this.connection = mysql.createConnection({
                    host: this.opts.host,
                    user: this.opts.user,
                    password: this.opts.password,
                    database: this.opts.database,
                    port: this.opts.port || 3306,
                    multipleStatements: false,
                });
                await new Promise((resolve, reject) => {
                    this.connection.connect(error => (error ? reject(error) : resolve()));
                });
                break;
            case 'sqlite':
                const dbPath = path.resolve(process.cwd(), this.opts.filename || 'database.sqlite');
                if (!fs.existsSync(dbPath)) {
                    fs.writeFileSync(dbPath, '');
                }
                this.connection = new sqlite3.Database(dbPath);
                break;
            default:
                throw new Error('Type de base de données non supporté');
        }
        if (this.debug) this.log(`Base de données ${this.type} connectée.`);
        if (this.opts.setup?.enable) await this.setup();
    }

    async setup() {
        if (!this.opts.setup?.enable) return;
        if (!this.opts.setup.file) throw new Error('Le fichier de configuration SQL doit être spécifié dans les options de configuration');
        if (!this.connection) throw new Error('La base de données doit être connectée avant de pouvoir exécuter le script de configuration');
        
        if (this.debug) this.log(`Démarrage de la configuration de la base de données à partir du fichier : ${this.opts.setup.file}`);
        await this.runFile(this.opts.setup.file);
        if (this.debug) this.log('Configuration de la base de données terminée.');
    }

    async query(sql, params = []) {
        if (!this.connection) throw new Error('Base de données non connectée');
        if (!['sqlite', 'mysql'].includes(this.type)) throw new Error('Type de base de données non supporté');
        if (!sql) throw new Error('Requête SQL manquante');
        if (!Array.isArray(params)) throw new Error('Les paramètres doivent être un tableau');
        if (params.some(param => typeof param !== 'string' && typeof param !== 'number')) {
            throw new Error('Les paramètres doivent tous avoir une valeur string ou number');
        }
        
        sql = sql.replaceAll('\n', ' ').trim().replaceAll(/\s+/g, ' ');
        if (this.debug) this.log(`[SQL] ${sql}${params.length > 0 ? ` | ${JSON.stringify(params)}` : ''}`);

        if (this.type === 'mysql') {
            return await new Promise((resolve, reject) => {
                this.connection.query(sql, params, (error, results) => {
                    if (error) return reject(error);
                    resolve(results);
                });
            });
        } else {
            return await new Promise((resolve, reject) => {
                this.connection.all(sql, params, (error, results) => {
                    if (error) return reject(error);
                    resolve(results);
                });
            });
        }
    }

    async runFile(sqlFilePath) {
        if (!this.connection) throw new Error('Base de données non connectée');
        if (!['sqlite', 'mysql'].includes(this.type)) throw new Error('Type de base de données non supporté');
        if (!fs.existsSync(sqlFilePath)) {
            throw new Error(`Fichier SQL non trouvé : ${sqlFilePath}`);
        }

        if (this.debug) this.log(`Exécution du fichier SQL : ${sqlFilePath}`);

        const sql = fs.readFileSync(sqlFilePath, 'utf8');
        const queries = sql.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').split(';').map(q => q.trim()).filter(q => q.length > 0);
        for (const query of queries) {
            try {
                await this.query(query);
            } catch (error) {
                this.log(`Erreur lors de l'exécution du fichier SQL "${sqlFilePath}" requête : ${query.replaceAll('\n', ' ').trim().replaceAll(/\s+/g, ' ')}\n` + error);
            }
        }
    }

    async close() {
        if (!this.connection) return;
        return await new Promise((resolve, reject) => {
            switch (this.type) {
                case 'sqlite': this.connection.close(err => (err ? reject(err) : resolve())); break;
                case 'mysql': this.connection.end(err => (err ? reject(err) : resolve())); break;
                default: return reject(new Error('Type de base de données non supporté'));
            }
            this.connection = null;
        });
    }

}

module.exports = Database;
