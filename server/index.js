require('dotenv').config({ path: './.env' });
const express = require('express');
const path = require('path');
const app = require('./app');

(async () => {
    // Connexion à la base de données
    await app.db.connect();

    // Affichage du frontend
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get(/.*/, (req, res) => {
        res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });

    // Démarrage du serveur
    app.listen(app.get('port'), () => {
        app.log('[READY] Backend online sur port ' + app.get('port'));
    });
})();