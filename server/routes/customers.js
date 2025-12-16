
const express = require('express');
const router = express.Router();
const { executeQuery } = require('../utils/db');
const { generateId, sanitize } = require('../utils/helpers');
const { authenticateToken } = require('../middleware/authMiddleware');

const mapCustomer = (row) => ({ id: row.ID, name: row.Name, phone: row.Phone, measurements: { length: row.MeasureLength || 0, shoulder: row.MeasureShoulder || 0, chest: row.MeasureChest || 0, waist: row.MeasureWaist || 0, kom: row.MeasureKom || 0, neck: row.MeasureNeck || 0, hand: row.MeasureHand || 0, kabk: row.MeasureKabk || 0, mafsal: row.MeasureMafsal || 0, khatwa: row.MeasureKhatwa || 0, belly: row.MeasureBelly || 0, hips: row.MeasureHips || 0, chestWidth: row.MeasureChestWidth || 0, wrist: row.MeasureWrist || 0, placketLength: row.MeasurePlacketLength || 0, collarWidth: row.MeasureCollarWidth || 0, sideLength: row.MeasureSideLength || 0, shoulderSlope: row.MeasureShoulderSlope || 0, armholeDepth: row.MeasureArmholeDepth || 0 }, lastOrderDate: row.LastOrderDate ? new Date(row.LastOrderDate).toISOString().split('T')[0] : null, preferredTailorId: row.PreferredTailorID, totalSpent: row.TotalSpent, ordersCount: row.OrdersCount, showroomId: row.ShowroomID });

router.get('/customers', authenticateToken, async (req, res) => {
    let q = "SELECT * FROM Customers WHERE TenantID = @tid"; const p = { tid: req.user.tenantId };
    if (req.query.showroomId) { q += " AND ShowroomID = @sid"; p.sid = req.query.showroomId; }
    const result = await executeQuery(q, p); res.json(result.recordset.map(mapCustomer));
});

router.get('/customers/search', authenticateToken, async (req, res) => {
    if(!req.query.phone) return res.json(undefined);
    const result = await executeQuery('SELECT TOP 1 * FROM Customers WHERE Phone LIKE @p AND TenantID = @tid', { p: `%${req.query.phone}%`, tid: req.user.tenantId });
    if(result.recordset.length > 0) res.json(mapCustomer(result.recordset[0])); else res.json(undefined);
});

router.post('/customers', authenticateToken, async (req, res) => {
    const id = generateId('cust'); const c = req.body; const m = c.measurements || {};
    await executeQuery(`INSERT INTO Customers (ID, TenantID, Name, Phone, ShowroomID, PreferredTailorID, MeasureLength, MeasureShoulder, MeasureChest, MeasureWaist, MeasureKom, MeasureNeck, MeasureHand, MeasureKabk, MeasureMafsal, MeasureKhatwa, MeasureBelly, MeasureHips, MeasureChestWidth, MeasureWrist, MeasurePlacketLength, MeasureCollarWidth, MeasureSideLength, MeasureShoulderSlope, MeasureArmholeDepth) VALUES (@id, @tid, @name, @phone, @shId, @prefId, @len, @shld, @chest, @waist, @kom, @neck, @hand, @kabk, @maf, @khat, @belly, @hips, @cw, @wrist, @placket, @cw2, @sl, @ss, @ad)`, 
    { id, tid: req.user.tenantId, name: c.name, phone: c.phone, shId: c.showroomId, prefId: sanitize(c.preferredTailorId), len: m.length||0, shld: m.shoulder||0, chest: m.chest||0, waist: m.waist||0, kom: m.kom||0, neck: m.neck||0, hand: m.hand||0, kabk: m.kabk||0, maf: m.mafsal||0, khat: m.khatwa||0, belly: m.belly||0, hips: m.hips||0, cw: m.chestWidth||0, wrist: m.wrist||0, placket: m.placketLength||0, cw2: m.collarWidth||0, sl: m.sideLength||0, ss: m.shoulderSlope||0, ad: m.armholeDepth||0 });
    res.json({ ...c, id });
});

router.put('/customers/:id', authenticateToken, async (req, res) => {
    const c = req.body; const m = c.measurements || {};
    await executeQuery(`UPDATE Customers SET Name=@name, Phone=@phone, MeasureLength=@len, MeasureShoulder=@shld, MeasureChest=@chest, MeasureWaist=@waist, MeasureKom=@kom, MeasureNeck=@neck, MeasureHand=@hand, MeasureKabk=@kabk, MeasureMafsal=@maf, MeasureKhatwa=@khat, MeasureBelly=@belly, MeasureHips=@hips, MeasureChestWidth=@cw, MeasureWrist=@wrist, MeasurePlacketLength=@placket, MeasureCollarWidth=@cw2, MeasureSideLength=@sl, MeasureShoulderSlope=@ss, MeasureArmholeDepth=@ad WHERE ID=@id AND TenantID=@tid`, 
    { id: req.params.id, tid: req.user.tenantId, name: c.name, phone: c.phone, len: m.length||0, shld: m.shoulder||0, chest: m.chest||0, waist: m.waist||0, kom: m.kom||0, neck: m.neck||0, hand: m.hand||0, kabk: m.kabk||0, maf: m.mafsal||0, khat: m.khatwa||0, belly: m.belly||0, hips: m.hips||0, cw: m.chestWidth||0, wrist: m.wrist||0, placket: m.placketLength||0, cw2: m.collarWidth||0, sl: m.sideLength||0, ss: m.shoulderSlope||0, ad: m.armholeDepth||0 });
    res.json(c);
});

module.exports = router;
