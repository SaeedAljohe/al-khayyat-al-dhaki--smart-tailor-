
const express = require('express');
const router = express.Router();
const { executeQuery } = require('../utils/db');
const { authenticateToken } = require('../middleware/authMiddleware');

router.get('/support/messages', authenticateToken, async (req, res) => {
    const { tenantId } = req.query;
    let query = "SELECT * FROM SupportMessages";
    let params = {};

    if (req.user.role === 'SUPER_ADMIN') {
        if (tenantId) {
            query += " WHERE TenantID = @tid ORDER BY Timestamp ASC";
            params.tid = tenantId;
            await executeQuery("UPDATE SupportMessages SET IsRead = 1 WHERE TenantID = @tid AND SenderRole = 'ADMIN'", { tid: tenantId });
        } else {
            return res.json([]);
        }
    } else {
        query += " WHERE TenantID = @tid ORDER BY Timestamp ASC";
        params.tid = req.user.tenantId;
        await executeQuery("UPDATE SupportMessages SET IsRead = 1 WHERE TenantID = @tid AND SenderRole = 'SUPER_ADMIN'", { tid: req.user.tenantId });
    }

    const result = await executeQuery(query, params);
    res.json(result.recordset.map(m => ({
        id: m.ID, tenantId: m.TenantID, senderRole: m.SenderRole, message: m.Message, timestamp: m.Timestamp, isRead: m.IsRead
    })));
});

router.get('/support/conversations', authenticateToken, async (req, res) => {
    if (req.user.role !== 'SUPER_ADMIN') return res.status(403).send('Forbidden');
    const result = await executeQuery(`
        SELECT T.ID as TenantID, T.CompanyName, MAX(M.Timestamp) as LastMessageTime,
        (SELECT TOP 1 Message FROM SupportMessages WHERE TenantID = T.ID ORDER BY Timestamp DESC) as LastMessage,
        SUM(CASE WHEN M.SenderRole = 'ADMIN' AND M.IsRead = 0 THEN 1 ELSE 0 END) as UnreadCount
        FROM Tenants T JOIN SupportMessages M ON M.TenantID = T.ID
        GROUP BY T.ID, T.CompanyName ORDER BY LastMessageTime DESC
    `);
    res.json(result.recordset);
});

router.post('/support/messages', authenticateToken, async (req, res) => {
    const { message, targetTenantId } = req.body;
    let tenantId, senderRole;
    if (req.user.role === 'SUPER_ADMIN') {
        if (!targetTenantId) return res.status(400).json({ error: 'Target Tenant ID required' });
        tenantId = targetTenantId; senderRole = 'SUPER_ADMIN';
    } else {
        tenantId = req.user.tenantId; senderRole = 'ADMIN';
    }
    await executeQuery(`INSERT INTO SupportMessages (TenantID, SenderRole, Message) VALUES (@tid, @role, @msg)`, { tid: tenantId, role: senderRole, msg: message });
    res.json({ success: true });
});

module.exports = router;
