
const express = require('express');
const router = express.Router();
const { executeQuery } = require('../utils/db');
const { generateId, sanitize } = require('../utils/helpers');
const { authenticateToken } = require('../middleware/authMiddleware');

router.get('/employees', authenticateToken, async (req, res) => {
    const result = await executeQuery('SELECT * FROM Employees WHERE TenantID = @tid', { tid: req.user.tenantId });
    res.json(result.recordset.map(r => ({ id: r.ID, name: r.Name, role: r.Role, phone: r.Phone, joinDate: r.JoinDate.toISOString().split('T')[0], managedShowroomId: r.ManagedShowroomID, factoryId: r.FactoryID })));
});

router.post('/employees', authenticateToken, async (req, res) => {
    const id = generateId('emp'); const e = req.body;
    await executeQuery('INSERT INTO Employees (ID, TenantID, Name, Role, Phone, ManagedShowroomID, FactoryID) VALUES (@id, @tid, @name, @role, @phone, @mgrId, @facId)', 
    { id, tid: req.user.tenantId, name: e.name, role: e.role, phone: e.phone, mgrId: sanitize(e.managedShowroomId), facId: sanitize(e.factoryId) });
    res.json({ ...e, id });
});

router.put('/employees/:id', authenticateToken, async (req, res) => {
    const e = req.body;
    await executeQuery('UPDATE Employees SET Name=@name, Role=@role, Phone=@phone, ManagedShowroomID=@mgrId, FactoryID=@facId WHERE ID=@id AND TenantID=@tid', 
    { id: req.params.id, tid: req.user.tenantId, name: e.name, role: e.role, phone: e.phone, mgrId: sanitize(e.managedShowroomId), facId: sanitize(e.factoryId) });
    res.json(e);
});

router.delete('/employees/:id', authenticateToken, async (req, res) => {
    await executeQuery('DELETE FROM Employees WHERE ID=@id AND TenantID=@tid', { id: req.params.id, tid: req.user.tenantId }); res.sendStatus(200);
});

module.exports = router;
