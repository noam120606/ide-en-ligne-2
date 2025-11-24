const express = require('express');
const router = express.Router();

router.post('/sql-query', async (req, res) => {
    const query = req.body.sql;
    if (!query) return res.status(400).json({ error: 'SQL query is required' });
    try {
        const result = await req.app.db.query(query);
        return res.status(200).json({ ok: true, result });
    } catch (err) {
        req.app.log('Database error during SQL query execution:\n' + err);
        return res.status(400).json({ error: err.message });
    }
});

module.exports = router;