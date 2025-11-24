const express = require('express');
const router = express.Router();

const User = require('../../../models/User');

router.post('/logout', async (req, res) => {

    if (!req.session.user)
        return res.status(401).json({ error: 'Unauthorized' });

    try {
        const userInstance = new User(req.app, req.session.user.id);
        await userInstance.init();
        await userInstance.clearToken();
        req.session.destroy(err => {
            if (err) {
                req.app.log('Error destroying session during logout:\n' + err);
                return res.status(500).json({ error: 'Internal server error' });
            }
            return res.status(200).json({ ok: true, success: true });
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'Internal server error' });
    }
    
});

module.exports = router;