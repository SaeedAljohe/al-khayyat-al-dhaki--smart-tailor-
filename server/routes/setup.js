
const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { authenticateToken } = require('../middleware/authMiddleware');
const { getDbPool, sql } = require('../utils/db');
const config = require('../dbConfig');

// --- SERVER CONFIGURATION API (READ/WRITE .env) ---
router.get('/setup/config', authenticateToken, (req, res) => {
    if (req.user.role !== 'SUPER_ADMIN') return res.status(403).json({ message: 'Unauthorized' });
    
    // Return safe config only (no passwords if possible, or masked)
    res.json({
        dbServer: process.env.DB_SERVER || 'localhost',
        dbName: process.env.DB_NAME || 'SmartTailorDB',
        dbUser: process.env.DB_USER || 'sa',
        dbInstance: process.env.DB_INSTANCE || 'SQLEXPRESS',
        smtpHost: process.env.SMTP_HOST || '',
        smtpUser: process.env.SMTP_USER || ''
    });
});

router.post('/setup/config', authenticateToken, (req, res) => {
    if (req.user.role !== 'SUPER_ADMIN') return res.status(403).json({ message: 'Unauthorized' });

    const { dbServer, dbName, dbUser, dbPassword, dbInstance, smtpHost, smtpUser, smtpPass } = req.body;
    
    // Construct .env content
    let envContent = '';
    // Preserve other keys if needed, for now we rewrite core keys
    envContent += `DB_SERVER=${dbServer}\n`;
    envContent += `DB_NAME=${dbName}\n`;
    envContent += `DB_USER=${dbUser}\n`;
    if (dbPassword) envContent += `DB_PASSWORD=${dbPassword}\n`; // Only update if provided
    else envContent += `DB_PASSWORD=${process.env.DB_PASSWORD || ''}\n`; // Keep existing
    
    // Handle Instance (allow empty)
    if (dbInstance !== undefined) envContent += `DB_INSTANCE=${dbInstance}\n`;
    else envContent += `DB_INSTANCE=${process.env.DB_INSTANCE || 'SQLEXPRESS'}\n`;
    
    envContent += `SMTP_HOST=${smtpHost}\n`;
    envContent += `SMTP_USER=${smtpUser}\n`;
    if (smtpPass) envContent += `SMTP_PASS=${smtpPass}\n`;
    else envContent += `SMTP_PASS=${process.env.SMTP_PASS || ''}\n`;

    // Keep JWT Secret and Port
    envContent += `JWT_SECRET=${process.env.JWT_SECRET || 'smart-tailor-super-secret-key'}\n`;
    envContent += `PORT=${process.env.PORT || 5000}\n`;

    try {
        const envPath = path.join(__dirname, '../.env');
        fs.writeFileSync(envPath, envContent);
        console.log('Server configuration updated via UI.');
        res.json({ success: true, message: 'Configuration saved. Please RESTART the server to apply changes.' });
    } catch (err) {
        console.error('Failed to write .env file:', err);
        res.status(500).json({ error: 'Failed to write configuration file.' });
    }
});

// --- MANUAL DB INIT ---
router.post('/setup/init-db', authenticateToken, async (req, res) => {
    if (req.user.role !== 'SUPER_ADMIN') return res.status(403).json({ message: 'Unauthorized' });
    
    // Logic extracted from index.js initSystem
    try {
        const targetDbName = config.database;
        // Connect to 'master' to check DB existence safely
        const masterConfig = {
            ...config,
            database: 'master',
            pool: { max: 10, min: 0, idleTimeoutMillis: 30000 }
        };
        
        const poolMaster = new sql.ConnectionPool(masterConfig);
        await poolMaster.connect();
        
        const dbRes = await poolMaster.request().query(`SELECT name FROM sys.databases WHERE name = '${targetDbName}'`);
        
        if (dbRes.recordset.length === 0) {
            await poolMaster.request().query(`CREATE DATABASE [${targetDbName}]`);
        }
        await poolMaster.close();

        // Connect to actual DB
        const pool = await getDbPool();
        const schemaPath = path.join(__dirname, '../../sql.txt');
        
        if (fs.existsSync(schemaPath)) {
            const sqlScript = fs.readFileSync(schemaPath, 'utf8');
            const batches = sqlScript.split(/\nGO\r?\n/i).filter(b => b.trim().length > 0);
            for (const batch of batches) {
                if(batch.replace(/--.*/g, '').trim().length === 0) continue;
                try {
                    await pool.request().query(batch);
                } catch (e) {}
            }
        }
        res.json({ success: true, message: 'Database initialized successfully' });
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
