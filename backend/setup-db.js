const { Client } = require('pg');

const client = new Client({
  host: 'localhost',
  port: 5432,
  database: 'postgres',
  user: 'postgres',
  password: 'postgres123'
});

client.connect()
  .then(() => console.log('Connected to PostgreSQL'))
  .then(() => client.query(`
    DO $$ 
    BEGIN 
      IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'postgres') THEN
        CREATE ROLE postgres WITH LOGIN SUPERUSER PASSWORD 'postgres123';
      END IF;
    END $$;
  `))
  .then(() => {
    console.log('✅ Role postgres created');
    return client.query('CREATE DATABASE bikefit_db');
  })
  .then(() => {
    console.log('✅ Database bikefit_db created');
  })
  .then(() => {
    return client.end();
  })
  .then(() => console.log('Connection closed'))
  .catch(err => {
    console.error('Error:', err.message);
    client.end();
  });