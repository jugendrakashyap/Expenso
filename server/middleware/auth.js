const jwt = require('jsonwebtoken');
require('dotenv').config();

const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer '))
        return res.status(401).json({ message: 'No token provided' });

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, process.env.SECRET_KEY);
        req.userId = decoded.id || decoded._id;
        req.user = decoded;
        if (!req.userId)
            return res.status(401).json({ message: 'Invalid token: missing user id. Please login again.' });
        next();
    } catch (err) {
        console.error('JWT verify error:', err.message, '| token prefix:', token?.slice(0, 20));
        return res.status(401).json({ message: 'Invalid or expired token. Please login again.' });
    }
};

module.exports = authMiddleware;
