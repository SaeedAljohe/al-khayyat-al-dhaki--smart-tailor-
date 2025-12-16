
const express = require('express');
const router = express.Router();
const { executeQuery } = require('../utils/db');
const { generateId, sanitize } = require('../utils/helpers');
const { authenticateToken } = require('../middleware/authMiddleware');

const mapOrder = (row) => ({ id: row.ID, customerId: row.CustomerID, customerName: row.CustomerName, phone: row.Phone, showroomId: row.ShowroomID, date: row.OrderDate ? new Date(row.OrderDate).toISOString().split('T')[0] : '', deliveryDate: row.DeliveryDate ? new Date(row.DeliveryDate).toISOString().split('T')[0] : '', status: row.Status, measurements: { length: row.MeasureLength || 0, shoulder: row.MeasureShoulder || 0, chest: row.MeasureChest || 0, waist: row.MeasureWaist || 0, kom: row.MeasureKom || 0, neck: row.MeasureNeck || 0, hand: row.MeasureHand || 0, kabk: row.MeasureKabk || 0, mafsal: row.MeasureMafsal || 0, khatwa: row.MeasureKhatwa || 0, belly: row.MeasureBelly || 0, hips: row.MeasureHips || 0, chestWidth: row.MeasureChestWidth || 0, wrist: row.MeasureWrist || 0, placketLength: row.MeasurePlacketLength || 0, collarWidth: row.MeasureCollarWidth || 0, sideLength: row.MeasureSideLength || 0, shoulderSlope: row.MeasureShoulderSlope || 0, armholeDepth: row.MeasureArmholeDepth || 0 }, fabric: row.FabricName, fabricColor: row.FabricColor, fabricUsed: row.FabricUsed, collarType: row.CollarType, cuffType: row.CuffType, pocketType: row.PocketType, placketType: row.PlacketType, notes: row.Notes, price: row.Price, printCount: row.PrintCount, invoicePrintCount: row.InvoicePrintCount, factoryPrintCount: row.FactoryPrintCount, reprintRequested: row.ReprintRequested, reprintReason: row.ReprintReason, assignedTailorId: row.AssignedTailorID, preferredTailorId: row.PreferredTailorID });

// Public Track Order
router.get('/public/track-order', async (req, res) => {
    const { query } = req.query;
    if (!query) return res.status(400).json({ error: 'Query required' });

    try {
        const result = await executeQuery(`
            SELECT TOP 1 ID as id, CustomerName as customerName, Status as status, DeliveryDate as deliveryDate, FabricName as fabric, FabricColor as fabricColor
            FROM Orders WHERE ID = @q OR Phone = @q ORDER BY OrderDate DESC
        `, { q: query });

        if (result.recordset.length > 0) {
            const o = result.recordset[0];
            o.deliveryDate = o.deliveryDate ? new Date(o.deliveryDate).toISOString().split('T')[0] : '';
            res.json(o);
        } else {
            res.status(404).json({ error: 'Order not found' });
        }
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Authenticated Routes
router.get('/orders', authenticateToken, async (req, res) => {
    let q = 'SELECT * FROM Orders WHERE TenantID = @tid'; const p = { tid: req.user.tenantId };
    if (req.query.showroomId) { q += ' AND ShowroomID = @sid'; p.sid = req.query.showroomId; }
    if (req.query.status) { q += ' AND Status = @stat'; p.stat = req.query.status; }
    if (req.query.customerId) { q += ' AND CustomerID = @cid'; p.cid = req.query.customerId; }
    q += ' ORDER BY OrderDate DESC';
    const result = await executeQuery(q, p); res.json(result.recordset.map(mapOrder));
});

router.post('/orders', authenticateToken, async (req, res) => {
    try {
        const id = req.body.id || generateId('ord'); const o = req.body; const m = o.measurements || {};
        await executeQuery(`INSERT INTO Orders (ID, TenantID, CustomerID, CustomerName, Phone, ShowroomID, OrderDate, DeliveryDate, Status, MeasureLength, MeasureShoulder, MeasureChest, MeasureWaist, MeasureKom, MeasureNeck, MeasureHand, MeasureKabk, MeasureMafsal, MeasureKhatwa, MeasureBelly, MeasureHips, MeasureChestWidth, MeasureWrist, MeasurePlacketLength, MeasureCollarWidth, MeasureSideLength, MeasureShoulderSlope, MeasureArmholeDepth, FabricName, FabricColor, FabricUsed, CollarType, CuffType, PocketType, PlacketType, Notes, Price, AssignedTailorID, PreferredTailorID) VALUES (@id, @tid, @cust, @name, @phone, @sh, @date, @del, @stat, @len, @shld, @chest, @waist, @kom, @neck, @hand, @kabk, @maf, @khat, @belly, @hips, @cw, @wrist, @placket, @cw2, @sl, @ss, @ad, @fab, @col, @used, @ct, @cft, @pt, @plt, @note, @price, @at, @ptId)`, 
        { id, tid: req.user.tenantId, cust: o.customerId, name: o.customerName, phone: o.phone, sh: o.showroomId, date: o.date, del: o.deliveryDate, stat: o.status, len: m.length, shld: m.shoulder, chest: m.chest, waist: m.waist, kom: m.kom, neck: m.neck, hand: m.hand, kabk: m.kabk, maf: m.mafsal, khat: m.khatwa, belly: m.belly||0, hips: m.hips||0, cw: m.chestWidth||0, wrist: m.wrist||0, placket: m.placketLength||0, cw2: m.collarWidth||0, sl: m.sideLength||0, ss: m.shoulderSlope||0, ad: m.armholeDepth||0, fab: o.fabric, col: o.fabricColor, used: o.fabricUsed, ct: o.collarType, cft: o.cuffType, pt: o.pocketType, plt: o.placketType, note: o.notes, price: o.price, at: sanitize(o.assignedTailorId), ptId: sanitize(o.preferredTailorId) });
        await executeQuery(`UPDATE Customers SET LastOrderDate = @date, OrdersCount = OrdersCount + 1, TotalSpent = TotalSpent + @price WHERE ID = @cust AND TenantID = @tid`, { tid: req.user.tenantId, date: o.date, price: o.price, cust: o.customerId });
        res.json({ ...o, id });
    } catch(e) { res.status(500).json({ error: e.message }); }
});

router.put('/orders/:id', authenticateToken, async (req, res) => {
    const o = req.body;
    await executeQuery(`UPDATE Orders SET Status=@st, AssignedTailorID=@at, FactoryPrintCount=@fpc, ReprintRequested=@rr, ReprintReason=@rrr, Notes=@notes WHERE ID=@id AND TenantID=@tid`, 
    { id: req.params.id, tid: req.user.tenantId, st: o.status, at: sanitize(o.assignedTailorId), fpc: o.factoryPrintCount, rr: o.reprintRequested ? 1 : 0, rrr: o.reprintReason, notes: o.notes });
    res.json(o);
});

router.patch('/orders/:id/status', authenticateToken, async (req, res) => {
    await executeQuery('UPDATE Orders SET Status = @st WHERE ID = @id AND TenantID = @tid', { id: req.params.id, tid: req.user.tenantId, st: req.body.status });
    res.json({ success: true });
});

router.patch('/orders/:id/print-count', authenticateToken, async (req, res) => {
    const col = req.body.type === 'print' ? 'PrintCount' : req.body.type === 'invoice' ? 'InvoicePrintCount' : 'FactoryPrintCount';
    await executeQuery(`UPDATE Orders SET ${col} = ${col} + 1 WHERE ID = @id AND TenantID = @tid`, { id: req.params.id, tid: req.user.tenantId });
    res.json({ success: true });
});

router.get('/export', authenticateToken, async (req, res) => {
    const orders = await executeQuery('SELECT * FROM Orders WHERE TenantID = @tid', { tid: req.user.tenantId });
    res.json(JSON.stringify({ orders: orders.recordset.map(mapOrder) }));
});

module.exports = router;
