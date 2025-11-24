// Depedencies
const express = require('express');
const fs = require('fs');

// Imports
const config = require('./config');
const Database = require('./utils/Database');
const SessionStore = require('./utils/SessionStore');


// Initialize app
const app = express();
app.set('env', config.prod ? 'prod' : 'dev');
app.set('port', config.port);

// Trust proxy if in production (for secure cookies behind a proxy)
if (app.get('env') === 'prod') {
    app.set('trust proxy', true);
}

app.log = require('./utils/Logger');
app.db = new Database({...config.database, log: app.log});

app.use(require('body-parser').json());
app.use(require('cors')(app.get('env') === 'prod' ? config.cors : {}));
app.use(require('express-session')({...config.session, store: new SessionStore(app.db)}));


// Load middlewares
fs.readdirSync('middlewares').forEach(function (file) {
    if (file.endsWith('.js')) {
        app.use(require(`./middlewares/${file}`));
    }
});

// Load routes
const apiRouter = require('./routes/loadApi');
app.use('/api', apiRouter);

module.exports = app;