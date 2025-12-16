
const cron = require('node-cron');
const sql = require('mssql');
const config = require('./dbConfig');
const emailService = require('./emailService');

// Local DB Pool for Scheduler to avoid conflicts
let pool = null;
const getPool = async () => {
    if (pool) return pool;
    pool = new sql.ConnectionPool(config);
    return await pool.connect();
};

const initScheduler = () => {
    console.log('📅 Scheduler Initialized');

    // =================================================================
    // JOB 1: Daily Check for Delayed Orders (Runs at 9:00 AM)
    // Criteria: Not Delivered/Ready AND Current Date > Delivery Date + 8 Days
    // =================================================================
    cron.schedule('0 9 * * *', async () => {
        console.log('⏰ Running Daily Delay Check...');
        try {
            const db = await getPool();
            
            // 1. Get all tenants with contact emails
            const tenants = await db.request().query("SELECT ID, CompanyName, ContactEmail FROM Tenants WHERE SubscriptionStatus = 'ACTIVE' AND ContactEmail IS NOT NULL");
            
            for (const tenant of tenants.recordset) {
                // 2. Find orders delayed > 8 days for this tenant
                const query = `
                    SELECT ID, CustomerName, Phone, DeliveryDate, Status,
                    DATEDIFF(day, DeliveryDate, GETDATE()) as DaysLate
                    FROM Orders 
                    WHERE TenantID = @tid 
                    AND Status NOT IN ('DELIVERED', 'READY_SHOWROOM', 'SENT_TO_SHOWROOM')
                    AND DATEDIFF(day, DeliveryDate, GETDATE()) > 8
                `;
                
                const result = await db.request()
                    .input('tid', tenant.ID)
                    .query(query);

                if (result.recordset.length > 0) {
                    console.log(`Found ${result.recordset.length} delayed orders for ${tenant.CompanyName}`);
                    // 3. Send Email
                    await emailService.sendDelayedOrdersAlert(tenant.ContactEmail, tenant.CompanyName, result.recordset);
                }
            }
        } catch (err) {
            console.error('Scheduler Delay Check Error:', err);
        }
    });

    // =================================================================
    // JOB 2: Monthly Report (Runs on 1st day of month at 8:00 AM)
    // =================================================================
    cron.schedule('0 8 1 * *', async () => {
        console.log('📊 Running Monthly Report Generation...');
        try {
            const db = await getPool();
            
            // Calculate Previous Month Range
            const date = new Date();
            date.setDate(0); // Go to last day of prev month
            const endOfPrevMonth = date.toISOString().split('T')[0];
            date.setDate(1); // Go to 1st day of prev month
            const startOfPrevMonth = date.toISOString().split('T')[0];
            const monthName = date.toLocaleString('ar-SA', { month: 'long' });

            const tenants = await db.request().query("SELECT ID, CompanyName, ContactEmail FROM Tenants WHERE SubscriptionStatus = 'ACTIVE' AND ContactEmail IS NOT NULL");

            for (const tenant of tenants.recordset) {
                // 1. Aggregate Financials
                const statsQuery = `
                    SELECT 
                        ISNULL(SUM(Price), 0) as Revenue,
                        COUNT(ID) as TotalOrders,
                        SUM(CASE WHEN Status = 'DELIVERED' THEN 1 ELSE 0 END) as Completed
                    FROM Orders 
                    WHERE TenantID = @tid 
                    AND OrderDate >= @start AND OrderDate <= @end
                `;
                
                const statsRes = await db.request()
                    .input('tid', tenant.ID)
                    .input('start', startOfPrevMonth)
                    .input('end', endOfPrevMonth)
                    .query(statsQuery);
                
                const stats = statsRes.recordset[0];

                // 2. Get Top Fabric
                const fabricQuery = `
                    SELECT TOP 1 FabricName 
                    FROM Orders 
                    WHERE TenantID = @tid AND OrderDate >= @start AND OrderDate <= @end
                    GROUP BY FabricName 
                    ORDER BY COUNT(*) DESC
                `;
                const fabRes = await db.request()
                    .input('tid', tenant.ID)
                    .input('start', startOfPrevMonth)
                    .input('end', endOfPrevMonth)
                    .query(fabricQuery);

                const reportData = {
                    totalRevenue: stats.Revenue,
                    totalOrders: stats.TotalOrders,
                    completedOrders: stats.Completed,
                    topFabric: fabRes.recordset.length > 0 ? fabRes.recordset[0].FabricName : 'لا يوجد'
                };

                // 3. Send Email
                if (stats.TotalOrders > 0) {
                    await emailService.sendMonthlyReport(tenant.ContactEmail, tenant.CompanyName, monthName, reportData);
                }
            }

        } catch (err) {
            console.error('Scheduler Monthly Report Error:', err);
        }
    });
};

module.exports = initScheduler;
