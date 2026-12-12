// Local / VPS entry point. Vercel uses api/index.js instead.
require('dotenv').config();
const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;
if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set');

connectDB()
  .then(() => {
    const server = http.createServer(app);
    require('./socket').init(server);
    server.listen(PORT, () => console.log(`API running on port ${PORT}`));
  })
  .catch((e) => { console.error(e.message); process.exit(1); });
