
const sql = require('mssql');
const config = require('../dbConfig');

// Add Pool settings
const dbConfig = {
    ...config,
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    }
};

let dbPool = null;

const getDbPool = async () => {
    if (dbPool) return dbPool;
    
    try {
        dbPool = new sql.ConnectionPool(dbConfig);
        const pool = await dbPool.connect();
        
        pool.on('error', err => {
            console.error('SQL Pool Error:', err);
            dbPool = null;
        });
        
        // console.log('✅ Database Pool Connected!');
        return pool;
    } catch (err) {
        console.error('❌ Database Connection Failed:', err.message);
        dbPool = null;
        throw err;
    }
};

async function executeQuery(query, params = {}) {
    try {
        const pool = await getDbPool();
        const request = pool.request();
        for (const key in params) {
            request.input(key, params[key]);
        }
        const result = await request.query(query);
        return result;
    } catch (err) {
        console.error("Query Execution Error:", err);
        if (err.code === 'ECONNCLOSED' || err.code === 'EPOSITION') {
            dbPool = null;
        }
        throw err;
    }
}

module.exports = { getDbPool, executeQuery, sql };
