const { Client } = require('pg');

const client = new Client({
    user: 'postgres',
    host: 'localhost',
    database: 'postgres',
    password: '1234',
    port: 5432,
});

const createDb = async () => {
    try {
        await client.connect();
        const res = await client.query("SELECT 1 FROM pg_database WHERE datname = 'recipes_db'");
        if (res.rowCount === 0) {
            await client.query('CREATE DATABASE recipes_db');
            console.log('Database recipes_db created.');
        } else {
            console.log('Database recipes_db already exists.');
        }
    } catch (err) {
        console.error('Error creating database:', err);
    } finally {
        await client.end();
    }
};

createDb();
