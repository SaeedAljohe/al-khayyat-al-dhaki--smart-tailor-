
const generateId = (prefix) => `${prefix}${Date.now()}${Math.floor(Math.random() * 100)}`;

const sanitize = (val) => val === undefined || val === null ? null : val;

const handleSqlError = (err, res, transaction = null) => {
    console.error("SQL Error in Route:", err);
    if (transaction) transaction.rollback().catch(e => console.error("Rollback failed", e));
    
    if (err.number === 2601 || err.number === 2627) {
        if (err.message.includes('Username')) {
            return res.status(400).json({ error: 'Username already taken' });
        }
        return res.status(400).json({ error: 'Duplicate record found' });
    }
    
    if (err.code === 'ESOCKET' || err.code === 'ELOGIN') {
        return res.status(503).json({ error: 'Database Connection Failed' });
    }
    res.status(500).json({ error: err.message || 'Internal Server Error' });
};

module.exports = { generateId, sanitize, handleSqlError };
