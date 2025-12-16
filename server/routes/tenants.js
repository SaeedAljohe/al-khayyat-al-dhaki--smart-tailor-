
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { executeQuery } = require('../utils/db');
const { handleSqlError } = require('../utils/helpers');
const { authenticateToken } = require('../middleware/authMiddleware');

router.get('/tenants', authenticateToken, async (req, res) => {
    if (req.user.role !== 'SUPER_ADMIN') return res.status(403).send('Forbidden');
    const result = await executeQuery(`SELECT T.*, (SELECT TOP 1 Username FROM Users U WHERE U.TenantID = T.ID AND U.Role = 'ADMIN') as AdminUsername FROM Tenants T ORDER BY CreatedAt DESC`);
    res.json(result.recordset);
});

router.put('/tenants/:id', authenticateToken, async (req, res) => {
    if (req.user.role !== 'SUPER_ADMIN') return res.status(403).send('Forbidden');
    const { CompanyName, PlanType, SubscriptionEndDate, ContactPhone, ContactEmail, SubscriptionStatus, adminUsername, adminPassword } = req.body;
    try {
        await executeQuery(`UPDATE Tenants SET CompanyName = @name, PlanType = @plan, SubscriptionEndDate = @end, ContactPhone = @phone, ContactEmail = @email, SubscriptionStatus = @status WHERE ID = @id`, 
        { id: req.params.id, name: CompanyName, plan: PlanType, end: SubscriptionEndDate, phone: ContactPhone, email: ContactEmail, status: SubscriptionStatus });

        if (adminUsername || adminPassword) {
            let userQuery = "UPDATE Users SET ";
            const userParams = { tid: req.params.id };
            const parts = [];
            if (adminUsername) { parts.push("Username = @u"); userParams.u = adminUsername; }
            if (adminPassword) { parts.push("Password = @p"); userParams.p = await bcrypt.hash(adminPassword, 10); }
            if (parts.length > 0) {
                userQuery += parts.join(", ") + " WHERE TenantID = @tid AND Role = 'ADMIN'";
                await executeQuery(userQuery, userParams);
            }
        }
        res.json({ success: true });
    } catch (err) { handleSqlError(err, res); }
});

router.put('/tenants/:id/status', authenticateToken, async (req, res) => {
    if (req.user.role !== 'SUPER_ADMIN') return res.status(403).send('Forbidden');
    await executeQuery('UPDATE Tenants SET SubscriptionStatus = @st WHERE ID = @id', { id: req.params.id, st: req.body.status });
    res.json({ success: true, id: req.params.id, status: req.body.status });
});

module.exports = router;
