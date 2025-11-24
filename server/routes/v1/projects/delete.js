const express = require('express');
const router = express.Router();

router.delete('/:id', async (req, res) => {

    if (!req.session.auth) return res.status(401).json({ error: 'Unauthorized' });

    const projectId = req.params.id;
    const projectData = await req.app.db.query(
        'SELECT * FROM projects WHERE id = ? AND owner_id = ?;',
        [projectId, req.session.user.id]
    );

    if (projectData.length === 0) {
        return res.status(404).json({ error: 'Project not found' });
    }

    try {
        await req.app.db.query(
            'DELETE FROM projects WHERE id = ?;',
            [projectId]
        );
        return res.status(200).json({ ok: true, success: true });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'Internal server error' });
    }

});

module.exports = router;