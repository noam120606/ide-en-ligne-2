module.exports = async (req, res, next) => {

    req.session.auth = false;
    
    if (!req.headers?.authorization) return next();

    if (!req.headers.authorization.startsWith('Bearer ')) return unauth(req, res);
    
    if (!req.session.user) return unauth(req, res);
    const token = req.headers.authorization.split(' ')[1];
    if (!token) return unauth(req, res);
    const tokenData = await req.app.db.query('SELECT token, expires_at FROM auth_tokens WHERE user_id = ?', [req.session.user.id]);
    if (tokenData.length === 0 || tokenData[0].token !== token) return unauth(req, res);

    if (tokenData[0].expires_at && new Date(tokenData[0].expires_at) < new Date()) {
        await req.app.db.query('DELETE FROM auth_tokens WHERE expires_at < ?', [new Date().toISOString().slice(0, 19).replace('T', ' ')]);
        return unauth(req, res);
    }

    req.session.auth = true;

    next();
    
}

function unauth(req, res) {
    req.session.destroy();
    return res.status(401).json({ error: 'Unauthorized' });
}