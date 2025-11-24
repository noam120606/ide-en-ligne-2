const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const crypto = require('crypto');

const User = require('../../../models/User');

router.post('/login', async (req, res) => {

    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Username and password are required' });

    let user;
    try {
        const results = await req.app.db.query('SELECT user_id, password_hash FROM users WHERE email = ?', [email]);
        if (results.length === 0) return res.status(401).json({ error: 'Account not found' });
        user = results[0];
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'Internal server error' });
    }

    try {
        const passwordMatch = await bcrypt.compare(password, user.password_hash);
        if (!passwordMatch) return res.status(401).json({ error: 'Invalid password' });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'Internal server error' });
    }

    const userInstance = new User(req.app, user.user_id);
    try {
        await userInstance.init();
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'Internal server error' });
    }

    // Generate a new token (for simplicity, using a random string here; consider using JWT or similar in production)
    const token = crypto.randomBytes(48).toString('hex');
    try {
        await userInstance.setToken(token);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'Internal server error' });
    }

    req.session.user = userInstance.toJSON();

    return res.status(200).json({ token: token, user: req.session.user });
    
});

module.exports = router;