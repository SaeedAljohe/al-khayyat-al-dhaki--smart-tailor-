
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { executeQuery, getDbPool, sql } = require('../utils/db');
const { generateId, handleSqlError } = require('../utils/helpers');
const { authenticateToken } = require('../middleware/authMiddleware');

router.get('/factories', authenticateToken, async (req, res) => {
    const result = await executeQuery("SELECT F.ID, F.Name, U.Username FROM Factories F LEFT JOIN Users U ON U.EntityID = F.ID AND U.Role = 'FACTORY' WHERE F.TenantID = @tid", { tid: req.user.tenantId });
    res.json(result.recordset.map(r => ({ id: r.ID, name: r.Name, username: r.Username })));
});

router.post('/factories', authenticateToken, async (req, res) => {
    const pool = await getDbPool(); const transaction = new sql.Transaction(pool);
    try {
        await transaction.begin();
        const facId = generateId('fac'); const userId = generateId('usr');
        const reqFac = new sql.Request(transaction); await reqFac.input('id', facId).input('tid', req.user.tenantId).input('name', req.body.name).query('INSERT INTO Factories (ID, TenantID, Name) VALUES (@id, @tid, @name)');
        const reqUser = new sql.Request(transaction); await reqUser.input('uid', userId).input('tid', req.user.tenantId).input('u', req.body.username).input('p', await bcrypt.hash(req.body.password, 10)).input('eid', facId).input('dn', req.body.name).query("INSERT INTO Users (ID, TenantID, Username, Password, Role, EntityID, DisplayName) VALUES (@uid, @tid, @u, @p, 'FACTORY', @eid, @dn)");
        await transaction.commit(); res.json({ id: facId, name: req.body.name });
    } catch(err) { handleSqlError(err, res, transaction); }
});

router.put('/factories/:id', authenticateToken, async (req, res) => {
    try {
        await executeQuery("UPDATE Factories SET Name=@name WHERE ID=@id AND TenantID=@tid", { id: req.params.id, tid: req.user.tenantId, name: req.body.name });
        let uQ = "UPDATE Users SET Username=@u"; const uP = { id: req.params.id, tid: req.user.tenantId, u: req.body.username };
        if (req.body.password) { uQ += ", Password=@p"; uP.p = await bcrypt.hash(req.body.password, 10); }
        uQ += " WHERE EntityID=@id AND TenantID=@tid AND Role='FACTORY'"; await executeQuery(uQ, uP);
        res.json({ success: true });
    } catch(err) { handleSqlError(err, res); }
});

module.exports = router;
