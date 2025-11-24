const session = require('express-session');

class SessionStore extends session.Store {

    constructor(db) {
        super();
        this.db = db;
    }

    get(sid, callback) {
        this.db.query('SELECT session_data FROM sessions WHERE sid = ?', [sid])
        .then(results => {
            if (results.length === 0) return callback(null, null);
            const session = JSON.parse(results[0].session_data);
            callback(null, session);
        })
        .catch(err => callback(err));
    }

    set(sid, session, callback) {
        const sessionStr = JSON.stringify(session);
        this.db.query('REPLACE INTO sessions (sid, session_data) VALUES (?, ?)', [sid, sessionStr])
        .then(() => callback(null))
        .catch(err => callback(err));
    }

    destroy(sid, callback) {
        this.db.query('DELETE FROM sessions WHERE sid = ?', [sid])
        .then(() => callback(null))
        .catch(err => callback(err));
    }
}

module.exports = SessionStore;