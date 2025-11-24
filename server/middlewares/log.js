module.exports = (req, res, next) => {
    
    req.app.log(`[REQUEST] [${req.ip}] ${req.method} ${req.url}`);
    next();
    
}