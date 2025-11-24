const express = require('express');
const router = express.Router();

router.post('/', async (req, res) => {

    if (!req.session.auth) return res.status(401).json({ error: 'Unauthorized' });

    const { name, description } = req.body;
    if (!name || typeof name !== 'string' || name.trim() === '') {
        return res.status(400).json({ error: 'Project name is required' });
    }

    try {
        const result = await req.app.db.query(
            'INSERT INTO projects (owner_id, name, description) VALUES (?, ?, ?);',
            [req.session.user.id, name.trim(), description ? description.trim() : null]
        );
        const projectId = result.insertId;
        const project = {
            id: projectId,
            user_id: req.session.user.id,
            name: name.trim(),
            description: description ? description.trim() : null,
            created_at: new Date()
        };
        return res.status(201).json(project);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;