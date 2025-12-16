
const express = require('express');
const router = express.Router();
const { executeQuery, getDbPool, sql } = require('../utils/db');
const { authenticateToken } = require('../middleware/authMiddleware');

router.get('/inventory', authenticateToken, async (req, res) => {
    const fabrics = await executeQuery('SELECT * FROM Fabrics WHERE TenantID = @tid', { tid: req.user.tenantId });
    const variants = await executeQuery('SELECT * FROM FabricVariants WHERE TenantID = @tid', { tid: req.user.tenantId });
    res.json(fabrics.recordset.map(f => ({ id: f.ID, name: f.Name, pricePerMeter: f.PricePerMeter, variants: variants.recordset.filter(v => v.FabricID === f.ID).map(v => ({ color: v.Color, quantity: v.Quantity })) })));
});

router.post('/inventory', authenticateToken, async (req, res) => {
    const pool = await getDbPool(); const transaction = new sql.Transaction(pool);
    try {
        await transaction.begin(); const req = new sql.Request(transaction);
        await req.input('tid', req.user.tenantId).query('DELETE FROM FabricVariants WHERE TenantID = @tid');
        await req.input('tid', req.user.tenantId).query('DELETE FROM Fabrics WHERE TenantID = @tid');
        for (const item of req.body) {
            const reqFab = new sql.Request(transaction); reqFab.input('id', item.id).input('tid', req.user.tenantId).input('name', item.name).input('price', item.pricePerMeter);
            await reqFab.query('INSERT INTO Fabrics (ID, TenantID, Name, PricePerMeter) VALUES (@id, @tid, @name, @price)');
            for (const v of item.variants) {
                const reqVar = new sql.Request(transaction); reqVar.input('tid', req.user.tenantId).input('fid', item.id).input('color', v.color).input('qty', v.quantity);
                await reqVar.query('INSERT INTO FabricVariants (TenantID, FabricID, Color, Quantity) VALUES (@tid, @fid, @color, @qty)');
            }
        }
        await transaction.commit(); res.json(req.body);
    } catch(e) { await transaction.rollback(); res.status(500).json({error:e.message}); }
});

router.post('/inventory/deduct', authenticateToken, async (req, res) => {
    const fabRows = await executeQuery('SELECT ID FROM Fabrics WHERE Name = @name AND TenantID = @tid', { name: req.body.fabricName, tid: req.user.tenantId });
    if (fabRows.recordset.length > 0) {
        await executeQuery(`UPDATE FabricVariants SET Quantity = CASE WHEN Quantity >= @qty THEN Quantity - @qty ELSE 0 END WHERE FabricID = @fid AND Color = @color AND TenantID = @tid`, 
        { fid: fabRows.recordset[0].ID, color: req.body.color, qty: req.body.quantity, tid: req.user.tenantId });
        res.json(true);
    } else res.json(false);
});

module.exports = router;
