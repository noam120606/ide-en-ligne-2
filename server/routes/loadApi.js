const express = require('express');
const fs = require('fs');
const path = require('path');

function loadVersion(filePath) {
    const router = express.Router();
    const files = fs.readdirSync(filePath);
    files.forEach(file => {
        const fullPath = path.join(filePath, file);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            const subRouter = loadVersion(path.join(filePath, file));
            router.use(`/${file}`, subRouter);
        } else if (stat.isFile() && file.endsWith('.js')) {
            const routeRouter = require(fullPath);
            router.use('/', routeRouter);
        }
    });
    return router;
}

const apiRouter = express.Router();
fs.readdirSync(path.join(__dirname, '..', 'routes')).forEach(versionDir => {
    const fullPath = path.join(__dirname, '..', 'routes', versionDir);
    if (fs.statSync(fullPath).isDirectory()) {
        const versionRouter = loadVersion(fullPath);
        apiRouter.use(`/${versionDir}`, versionRouter);
    }
});

module.exports = apiRouter;