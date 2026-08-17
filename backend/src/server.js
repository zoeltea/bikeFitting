require('dotenv').config({ override: true });
const app = require('./app');
const db = require('./config/database');

const PORT = process.env.PORT || 5000;

db.query('SELECT NOW()')
  .then(() => console.log('✅ Database terhubung'))
  .catch(err => {
    console.error('❌ Database connection failed:', err.stack);
    process.exit(1);
  });

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});