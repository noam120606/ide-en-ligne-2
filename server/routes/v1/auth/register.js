const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');

const User = require('../../../models/User');

router.post('/register', async (req, res) => {

    const { username, email, password } = req.body;
    if (!username || !password || !email) return res.status(400).json({ error: 'Username and password are required' });
    
    try {
        const existingUsername = await req.app.db.query('SELECT user_id FROM users WHERE username = ?;', [username]);
        if (existingUsername.length > 0) return res.status(409).json({ error: 'Username already exists' });
        const existingEmail = await req.app.db.query('SELECT user_id FROM users WHERE email = ?;', [email]);
        if (existingEmail.length > 0) return res.status(409).json({ error: 'Email already exists' });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'Internal server error' });
    }

    try {
        const passwordHash = await bcrypt.hash(password, 10);
        await req.app.db.query('INSERT INTO users (username, password_hash, email) VALUES (?, ?, ?)', [username, passwordHash, email]);
        const userData = await req.app.db.query('SELECT user_id FROM users WHERE username = ?;', [username]);
        const userId = userData[0].user_id;
        const userInstance = new User(req.app, userId);
        await userInstance.init();
        req.session.user = userInstance.toJSON();
        return res.status(201).json({ ok: true, user: req.session.user });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'Internal server error' });
    }
    
});

module.exports = router;