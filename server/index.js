
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const https = require('https');
const sql = require('mssql');
const config = require('./dbConfig');
const { getDbPool } = require('./utils/db');
const initScheduler = require('./scheduler'); 

const app = express();

// --- NETWORK CONFIGURATION ---
app.use(cors({
    origin: function (origin, callback) {
        if (!origin) return callback(null, true);
        return callback(null, true);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
    credentials: true
}));

app.use(express.json());

// --- LOGGING MIDDLEWARE ---
app.use((req, res, next) => {
    const ip = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url} - From: ${ip}`);
    next();
});

// --- IMPORT ROUTES ---
app.use('/api', require('./routes/auth'));
app.use('/api', require('./routes/tenants'));
app.use('/api', require('./routes/support'));
app.use('/api', require('./routes/factories'));
app.use('/api', require('./routes/showrooms'));
app.use('/api', require('./routes/employees'));
app.use('/api', require('./routes/customers'));
app.use('/api', require('./routes/orders'));
app.use('/api', require('./routes/inventory'));
app.use('/api', require('./routes/styles'));
app.use('/api', require('./routes/settings'));
app.use('/api', require('./routes/logs'));
app.use('/api', require('./routes/setup'));

// Health Check
app.get('/api/health', (req, res) => {
    res.json({ success: true, message: 'Server is running', timestamp: new Date().toISOString() });
});

// --- SYSTEM INITIALIZATION ---
const initSystem = async () => {
    console.log("-----------------------------------------");
    console.log("Initializing Smart Tailor System...");

    const targetDbName = config.database;

    // 1. Check/Create Database
    try {
        const masterConfig = { ...config, database: 'master', pool: { max: 10, min: 0, idleTimeoutMillis: 30000 } };
        const poolMaster = new sql.ConnectionPool(masterConfig);
        await poolMaster.connect();
        
        const res = await poolMaster.request().query(`SELECT name FROM sys.databases WHERE name = '${targetDbName}'`);
        
        if (res.recordset.length === 0) {
            console.log(`Database [${targetDbName}] not found. Creating...`);
            await poolMaster.request().query(`CREATE DATABASE [${targetDbName}]`);
            console.log(`Database [${targetDbName}] created successfully.`);
        } else {
            console.log(`Database [${targetDbName}] exists.`);
        }
        await poolMaster.close();

    } catch (err) {
        console.warn("⚠️  DATABASE CONNECTION FAILED");
        console.warn(`   Error: ${err.message}`);
        console.warn("👉 Server is starting in SETUP MODE.");
        return; 
    }

    // 2. Check/Create Tables (Execute Schema)
    try {
        const pool = await getDbPool(); // Connects to targetDbName
        
        const schemaPath = path.join(__dirname, '../sql.txt');
        if (fs.existsSync(schemaPath)) {
            console.log("Verifying Database Schema (Creating missing tables)...");
            const sqlScript = fs.readFileSync(schemaPath, 'utf8');
            const batches = sqlScript.split(/\nGO\r?\n/i).filter(b => b.trim().length > 0);

            for (const batch of batches) {
                if(batch.replace(/--.*/g, '').trim().length === 0) continue;
                try {
                    await pool.request().query(batch);
                } catch (e) {}
            }
            console.log("Schema verification completed. System Ready.");
        }
    } catch (err) {
        console.error("CRITICAL: Failed to execute schema.", err.message);
    }
    console.log("-----------------------------------------");
    
    // 3. Initialize Cron Scheduler
    initScheduler();
};

const PORT = process.env.PORT || 5000;

// --- HTTPS / SSL LOGIC ---
const certPath = path.join(__dirname, 'cert.pem');
const keyPath = path.join(__dirname, 'key.pem');
const hasSSL = fs.existsSync(certPath) && fs.existsSync(keyPath);

// Initialize Database then Start Server
initSystem().then(() => {
    if (hasSSL) {
        try {
            const httpsOptions = { key: fs.readFileSync(keyPath), cert: fs.readFileSync(certPath) };
            https.createServer(httpsOptions, app).listen(PORT, '0.0.0.0', () => {
                console.log(`Smart Tailor Server running securely on HTTPS at port ${PORT}`);
            });
        } catch (e) {
            console.error("Failed to start HTTPS server:", e.message);
            app.listen(PORT, '0.0.0.0', () => console.log(`Smart Tailor Server running on HTTP at port ${PORT}`));
        }
    } else {
        app.listen(PORT, '0.0.0.0', () => {
            console.log(`Smart Tailor Server running on HTTP at port ${PORT}`);
        });
    }
}).catch(err => {
    console.error("Initialization Failed. Server will not start.", err);
});
