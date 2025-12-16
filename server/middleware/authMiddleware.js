
const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'smart-tailor-super-secret-key';

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Access Denied' });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ message: 'Invalid Token' });
        req.user = user;
        
        if (req.user.role === 'SUPER_ADMIN') {
            next();
            return;
        }

        if (!req.user.tenantId) {
             return res.status(403).json({ message: 'Tenant Context Missing' });
        }
        next();
    });
};

module.exports = { authenticateToken, JWT_SECRET };
