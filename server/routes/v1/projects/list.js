const express = require('express');
const router = express.Router();

router.get('/', async (req, res) => {

    if (!req.session.auth) return res.status(401).json({ error: 'Unauthorized' });

    try {
        const result = await req.app.db.query(
            'SELECT * FROM projects WHERE owner_id = ?;',
            [req.session.user.id]
        );
        return res.status(200).json(result);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;