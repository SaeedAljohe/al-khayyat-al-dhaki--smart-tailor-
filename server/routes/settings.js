
const express = require('express');
const router = express.Router();
const { executeQuery } = require('../utils/db');
const { authenticateToken } = require('../middleware/authMiddleware');

router.get('/settings', authenticateToken, async (req, res) => {
    const result = await executeQuery("SELECT Value FROM Settings WHERE [Key] = 'MainConfig' AND TenantID = @tid", { tid: req.user.tenantId });
    res.json(result.recordset.length > 0 ? JSON.parse(result.recordset[0].Value) : {});
});

router.put('/settings', authenticateToken, async (req, res) => {
    const val = JSON.stringify(req.body);
    const check = await executeQuery("SELECT * FROM Settings WHERE [Key] = 'MainConfig' AND TenantID = @tid", { tid: req.user.tenantId });
    if (check.recordset.length > 0) await executeQuery("UPDATE Settings SET Value = @val WHERE [Key] = 'MainConfig' AND TenantID = @tid", { tid: req.user.tenantId, val });
    else await executeQuery("INSERT INTO Settings (TenantID, [Key], Value) VALUES (@tid, 'MainConfig', @val)", { tid: req.user.tenantId, val });
    res.json(req.body);
});

module.exports = router;
