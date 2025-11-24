const express = require('express');
const router = express.Router();

const User = require('../../../models/User');

router.get('/user', async (req, res) => {

    if (!req.session.auth) return res.status(401).json({ error: 'Unauthorized' });

    const userInstance = new User(req.app, req.session.user.id);
    try {
        await userInstance.init();
        return res.status(200).json({ user: userInstance.toJSON() });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'Internal server error' });
    }
    
});

module.exports = router;