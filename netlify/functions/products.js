const mysql = require('mysql2/promise');

exports.handler = async (event, context) => {
    const headers = {
        'Content-Type': 'application/json'
    };

    if (event.httpMethod !== 'GET') {
        return {
            statusCode: 405,
            headers,
            body: JSON.stringify({ error: 'Method not allowed' })
        };
    }

    const params = event.queryStringParameters || {};
    let connection;

    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            port: process.env.DB_PORT,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            ssl: {
                ca: process.env.DB_CA_CERT.replace(/\\n/g, '\n'),
                rejectUnauthorized: false
            }
        });

        let sql = 'SELECT product_id, product_name, category, price, stock_quantity FROM products WHERE 1=1';
        const values = [];

        if (params.search && params.search.trim() !== '') {
            sql += ' AND product_name LIKE ?';
            values.push(`%${params.search.trim()}%`);
        }

        if (params.category && params.category.trim() !== '') {
            sql += ' AND category = ?';
            values.push(params.category.trim());
        }

        if (params.price && params.price.trim() !== '') {
            if (params.price === '0-50') {
                sql += ' AND price < 50';
            } else if (params.price === '50-100') {
                sql += ' AND price >= 50 AND price <= 100';
            } else if (params.price === '100+') {
                sql += ' AND price > 100';
            }
        }

        sql += ' ORDER BY product_name ASC';

        const [rows] = await connection.execute(sql, values);

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify(rows)
        };
    } catch (error) {
        console.error('Database error:', {
            code: error.code,
            message: error.message
        });

        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ error: 'Database query failed' })
        };
    } finally {
        if (connection) {
            await connection.end();
        }
    }
};
