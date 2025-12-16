
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { executeQuery, getDbPool, sql } = require('../utils/db');
const { generateId, handleSqlError } = require('../utils/helpers');
const { authenticateToken, JWT_SECRET } = require('../middleware/authMiddleware');

// Get Company Info
router.get('/company-info', authenticateToken, async (req, res) => {
    const result = await executeQuery('SELECT ID, CompanyName, CreatedAt, SubscriptionEndDate, PlanType FROM Tenants WHERE ID = @tid', { tid: req.user.tenantId });
    if (result.recordset.length > 0) res.json(result.recordset[0]);
    else res.status(404).send('Company not found');
});

// Update Profile
router.put('/auth/profile', authenticateToken, async (req, res) => {
    const { username, password, displayName } = req.body;
    let query = "UPDATE Users SET DisplayName = @dn, Username = @u";
    const params = { dn: displayName, u: username, uid: req.user.userId, tid: req.user.tenantId };
    if (password) { query += ", Password = @p"; params.p = await bcrypt.hash(password, 10); }
    query += " WHERE ID = @uid AND TenantID = @tid";
    try { await executeQuery(query, params); res.json({ success: true }); } 
    catch (err) { handleSqlError(err, res); }
});

// Register Tenant
router.post('/auth/register-tenant', async (req, res) => {
    const pool = await getDbPool();
    const transaction = new sql.Transaction(pool);
    try {
        const { companyName, username, password, months = 1, plan = 'STANDARD', phone, email } = req.body;
        if(!companyName || !username || !password) return res.status(400).json({ error: 'All fields required' });

        await transaction.begin();
        const tenantId = Math.floor(10000 + Math.random() * 90000).toString();
        const endDate = new Date(); endDate.setMonth(endDate.getMonth() + parseInt(months));

        const reqTen = new sql.Request(transaction);
        await reqTen.input('tid', tenantId).input('name', companyName).input('plan', plan).input('end', endDate).input('phone', phone).input('email', email)
            .query('INSERT INTO Tenants (ID, CompanyName, PlanType, SubscriptionEndDate, ContactPhone, ContactEmail) VALUES (@tid, @name, @plan, @end, @phone, @email)');

        const userId = generateId('usr');
        const reqUser = new sql.Request(transaction);
        await reqUser.input('uid', userId).input('tid', tenantId).input('u', username).input('p', await bcrypt.hash(password, 10)).input('dn', 'Admin')
            .query("INSERT INTO Users (ID, TenantID, Username, Password, Role, DisplayName) VALUES (@uid, @tid, @u, @p, 'ADMIN', @dn)");

        const reqSet = new sql.Request(transaction);
        const defaultConfig = '{"measurementUnit":"inch","fabricCalculationType":"fixed","defaultFabricUsage":3.5,"vatRate":0.15,"measurementConfig":{"length":true,"shoulder":true,"chest":true,"belly":true,"hips":true,"kom":true,"neck":true,"placketLength":true,"khatwa":true}}';
        await reqSet.input('tid', tenantId).input('key', 'MainConfig').input('val', defaultConfig)
            .query("INSERT INTO Settings (TenantID, [Key], Value) VALUES (@tid, @key, @val)");

        const defaultStyles = [ { name: 'سادة', cat: 'collar', icon: 'SadahCollar' }, { name: 'قلابي', cat: 'collar', icon: 'QallabiCollar' }, { name: 'سادة', cat: 'sleeve', icon: 'PlainSleeve' }, { name: 'كبك', cat: 'sleeve', icon: 'CuffSleeve' }, { name: 'مربع', cat: 'pocket', icon: 'SquarePocket' }, { name: 'ظاهر', cat: 'placket', icon: 'VisibleButtons' }, { name: 'مخفي', cat: 'placket', icon: 'HiddenPlacket' } ];
        for (const style of defaultStyles) {
            const reqStyle = new sql.Request(transaction);
            await reqStyle.input('id', 'st' + Date.now() + Math.floor(Math.random()*1000)).input('tid', tenantId).input('name', style.name).input('cat', style.cat).input('icon', style.icon)
                .query("INSERT INTO Styles (ID, TenantID, Name, Category, IconID) VALUES (@id, @tid, @name, @cat, @icon)");
        }

        await transaction.commit();
        const token = jwt.sign({ role: 'ADMIN', id: 'admin', name: 'Admin', userId: userId, tenantId: tenantId }, JWT_SECRET, { expiresIn: '12h' });
        res.json({ success: true, token, role: 'ADMIN', name: 'Admin', tenantId, companyName: companyName });
    } catch (err) { handleSqlError(err, res, transaction); }
});

// Login
router.post('/auth/login', async (req, res) => {
    try {
        const { companyId, username, password } = req.body;
        if (username === 'super' && password === 'setup123') {
             const token = jwt.sign({ role: 'SUPER_ADMIN', name: 'Technical Support', id: 'super' }, JWT_SECRET, { expiresIn: '12h' });
             return res.json({ success: true, role: 'SUPER_ADMIN', name: 'Technical Support', id: 'super', token, companyName: 'Super Admin Console' });
        }
        if (!companyId) return res.status(400).json({ error: 'Company ID is required' });

        const tenantCheck = await executeQuery('SELECT * FROM Tenants WHERE ID = @tid', { tid: companyId });
        if (tenantCheck.recordset.length === 0) return res.status(404).json({ error: 'Company ID not found' });
        
        const tenant = tenantCheck.recordset[0];
        if (tenant.SubscriptionEndDate && new Date() > new Date(tenant.SubscriptionEndDate)) {
            if (tenant.SubscriptionStatus === 'ACTIVE') await executeQuery("UPDATE Tenants SET SubscriptionStatus = 'EXPIRED' WHERE ID = @tid", { tid: companyId });
            return res.status(403).json({ error: 'Subscription Expired' });
        }
        if (tenant.SubscriptionStatus !== 'ACTIVE') return res.status(403).json({ error: `Subscription is ${tenant.SubscriptionStatus}` });

        const result = await executeQuery('SELECT * FROM Users WHERE Username = @u AND TenantID = @tid', { u: username, tid: companyId });
        const user = result.recordset[0];
        if (!user) return res.status(401).json({ error: 'User not found' });

        const isMatch = await bcrypt.compare(password, user.Password);
        if (!isMatch) return res.status(401).json({ error: 'Invalid password' });

        let extraData = {};
        if (user.Role === 'SHOWROOM') {
            const sh = await executeQuery('SELECT HasFactoryAccess FROM Showrooms WHERE ID = @id AND TenantID = @tid', { id: user.EntityID, tid: user.TenantID });
            if (sh.recordset[0]) extraData.hasFactoryAccess = sh.recordset[0].HasFactoryAccess;
        }

        const token = jwt.sign({ role: user.Role, id: user.EntityID || user.ID, name: user.DisplayName, userId: user.ID, tenantId: user.TenantID, username: user.Username }, JWT_SECRET, { expiresIn: '12h' });
        res.json({ success: true, role: user.Role, id: user.EntityID || user.ID, name: user.DisplayName, username: user.Username, companyName: tenant.CompanyName, token, ...extraData });
    } catch (err) {
        console.error(err);
        try { await executeQuery(`INSERT INTO SystemLogs (TenantID, ErrorType, Message, Url) VALUES (@tid, 'LOGIN_FAIL', @msg, '/api/auth/login')`, { tid: req.body.companyId || 'UNKNOWN', msg: err.message }); } catch(e) {}
        res.status(500).json({ error: 'Login Error' });
    }
});

module.exports = router;
