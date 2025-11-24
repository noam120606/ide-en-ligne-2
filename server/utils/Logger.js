const fs = require('fs');

module.exports = (msg) => {

    const str = `[${new Date().toISOString()}] ${msg}`;
    const logFile = `logs/${new Date().toISOString().slice(0,10)}.log`;

    if (!fs.existsSync(logFile)) {
        fs.writeFileSync(logFile, `Logs du ${new Date().toISOString().slice(0,10)}\n\n`);
    }

    fs.appendFile(logFile, `${str}\n`, err => {
        if (err) console.error('Erreur écriture log :', err);
    });

    console.log(str);
}