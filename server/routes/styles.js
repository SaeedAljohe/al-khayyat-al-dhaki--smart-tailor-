
const express = require('express');
const router = express.Router();
const { executeQuery, getDbPool, sql } = require('../utils/db');
const { sanitize } = require('../utils/helpers');
const { authenticateToken } = require('../middleware/authMiddleware');

router.get('/styles', authenticateToken, async (req, res) => {
    const result = await executeQuery('SELECT * FROM Styles WHERE TenantID = @tid', { tid: req.user.tenantId });
    res.json(result.recordset.map(r => ({ id: r.ID, name: r.Name, category: r.Category, iconId: r.IconID, imageUrl: r.ImageUrl })));
});

router.post('/styles', authenticateToken, async (req, res) => {
    const pool = await getDbPool(); const transaction = new sql.Transaction(pool);
    try {
        await transaction.begin(); await new sql.Request(transaction).input('tid', req.user.tenantId).query('DELETE FROM Styles WHERE TenantID = @tid');
        for (const s of req.body) {
            const r = new sql.Request(transaction); r.input('id', s.id).input('tid', req.user.tenantId).input('name', s.name).input('cat', s.category).input('icon', sanitize(s.iconId)).input('img', sanitize(s.imageUrl));
            await r.query('INSERT INTO Styles (ID, TenantID, Name, Category, IconID, ImageUrl) VALUES (@id, @tid, @name, @cat, @icon, @img)');
        }
        await transaction.commit(); res.json(req.body);
    } catch(e) { await transaction.rollback(); res.status(500).send('Error'); }
});

module.exports = router;
