
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { executeQuery, getDbPool, sql } = require('../utils/db');
const { generateId, sanitize, handleSqlError } = require('../utils/helpers');
const { authenticateToken } = require('../middleware/authMiddleware');

router.get('/showrooms', authenticateToken, async (req, res) => {
    const result = await executeQuery("SELECT S.*, U.Username FROM Showrooms S LEFT JOIN Users U ON U.EntityID = S.ID AND U.Role = 'SHOWROOM' WHERE S.TenantID = @tid", { tid: req.user.tenantId });
    res.json(result.recordset.map(r => ({ id: r.ID, name: r.Name, vatNumber: r.VatNumber, address: r.Address, googleMapUrl: r.GoogleMapUrl, isActive: r.IsActive, linkedFactoryId: r.LinkedFactoryID, username: r.Username, hasFactoryAccess: r.HasFactoryAccess })));
});

router.post('/showrooms', authenticateToken, async (req, res) => {
    const pool = await getDbPool(); const transaction = new sql.Transaction(pool);
    try {
        await transaction.begin();
        const shId = generateId('sh'); const userId = generateId('usr'); const s = req.body;
        const reqSh = new sql.Request(transaction); await reqSh.input('tid', req.user.tenantId).query(`INSERT INTO Showrooms (ID, TenantID, Name, VatNumber, Address, GoogleMapUrl, IsActive, LinkedFactoryID, HasFactoryAccess) VALUES ('${shId}', @tid, N'${s.name}', '${s.vatNumber}', N'${s.address}', N'${s.googleMapUrl}', ${s.isActive?1:0}, '${sanitize(s.linkedFactoryId)||''}', ${s.hasFactoryAccess?1:0})`);
        const reqUser = new sql.Request(transaction); await reqUser.input('uid', userId).input('tid', req.user.tenantId).input('u', s.username).input('p', await bcrypt.hash(s.password, 10)).input('eid', shId).input('dn', s.name).query("INSERT INTO Users (ID, TenantID, Username, Password, Role, EntityID, DisplayName) VALUES (@uid, @tid, @u, @p, 'SHOWROOM', @eid, @dn)");
        await transaction.commit(); res.json({ ...s, id: shId });
    } catch(err) { handleSqlError(err, res, transaction); }
});

router.put('/showrooms/:id', authenticateToken, async (req, res) => {
    try {
        const s = req.body;
        await executeQuery(`UPDATE Showrooms SET Name=@name, VatNumber=@vat, Address=@addr, GoogleMapUrl=@map, IsActive=@active, LinkedFactoryID=@facId, HasFactoryAccess=@access WHERE ID=@id AND TenantID=@tid`, 
        { id: req.params.id, tid: req.user.tenantId, name: s.name, vat: s.vatNumber, addr: s.address, map: s.googleMapUrl, active: s.isActive, facId: sanitize(s.linkedFactoryId), access: s.hasFactoryAccess });
        let uQ = "UPDATE Users SET Username=@u"; const uP = { id: req.params.id, tid: req.user.tenantId, u: s.username };
        if (s.password) { uQ += ", Password=@p"; uP.p = await bcrypt.hash(s.password, 10); }
        uQ += " WHERE EntityID=@id AND TenantID=@tid AND Role='SHOWROOM'"; await executeQuery(uQ, uP);
        res.json({ success: true });
    } catch(err) { handleSqlError(err, res); }
});

module.exports = router;
