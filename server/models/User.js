/*
{
  "id": "string (UUID ou identifiant unique)",
  "username": "string, nom d'utilisateur unique",
  "email": "string, adresse email",
  "admin": "boolean, true si l'utilisateur est admin",
  "createdAt": "string ISO date de création",
  "updatedAt": "string ISO date de dernière modification",
  "projects": [
    {
      "id": "string, identifiant projet",
      "name": "string, nom projet",
      "permission": "string, permission de l'utilisateur pour ce projet (ex: read, write, admin)"
    }
  ]
}
*/

class User {
    constructor(app, id) {
        this.app = app;
        this.id = id;
        this.username = null;
        this.email = null;
        this.admin = false;
        this.createdAt = null;
        this.updatedAt = null;
        this.projects = [];
        this.token = null;
    }

    async init() {
        const userData = await this.app.db.query('SELECT user_id, username, email, admin, created_at, updated_at FROM users WHERE user_id = ?', [this.id]);
        if (userData.length === 0) throw new Error('User not found');
        const user = userData[0];
        this.username = user.username;
        this.email = user.email;
        this.admin = user.admin === 1;
        this.createdAt = user.created_at;
        this.updatedAt = user.updated_at;

        const projectData = await this.app.db.query(
            `SELECT p.project_id, p.name
             FROM projects p
             JOIN user_projects up ON p.project_id = up.project_id
             WHERE up.user_id = ?`,
            [this.id]
        );
        this.projects = projectData.map(proj => ({
            id: proj.project_id,
            name: proj.name,
        }));

        const tokenData = await this.app.db.query('SELECT token FROM auth_tokens WHERE user_id = ?', [this.id]);
        if (tokenData.length > 0) {
            this.token = tokenData[0].token;
        }
    }
    
    async setToken(token) {
        this.token = token;
        return await this.app.db.query('REPLACE INTO auth_tokens (user_id, token, expires_at) VALUES (?, ?, ?)', [this.id, token, new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 19).replace('T', ' ')]); // Token valide 7 jours
    }

    async clearToken() {
        this.token = null;
        return await this.app.db.query('DELETE FROM auth_tokens WHERE user_id = ?', [this.id]);
    }

    toJSON() {
        return {
            id: this.id,
            username: this.username,
            email: this.email,
            admin: this.admin,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt,
            projects: this.projects,
            token: this.token
        };
    }
}

module.exports = User;