
const express = require('express');
const router = express.Router();
const { executeQuery } = require('../utils/db');
const { authenticateToken } = require('../middleware/authMiddleware');

router.get('/logs', authenticateToken, async (req, res) => {
    if (req.user.role !== 'SUPER_ADMIN') return res.status(403).send('Forbidden');
    const result = await executeQuery('SELECT TOP 100 * FROM SystemLogs ORDER BY Timestamp DESC');
    res.json(result.recordset);
});

router.post('/logs', async (req, res) => {
    try {
        await executeQuery(`INSERT INTO SystemLogs (TenantID, CompanyName, ErrorType, Message, Url) VALUES (@tid, @name, @type, @msg, @url)`, 
        { tid: req.body.tenantId, name: req.body.companyName, type: req.body.errorType, msg: req.body.message, url: req.body.url });
        res.json({ success: true });
    } catch(e) { res.json({ success: false }); }
});

module.exports = router;
