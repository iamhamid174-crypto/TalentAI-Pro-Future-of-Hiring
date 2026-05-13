const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: '*', methods: ['GET','POST','PATCH','DELETE'], allowedHeaders: ['Content-Type','Authorization'] }));
app.use(rateLimit({ windowMs: 15*60*1000, max: 500 }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api', require('./routes/api'));
app.get('/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));
app.use(express.static(path.join(__dirname, '../frontend')));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../frontend/index.html')));
app.use((err, req, res, next) => { console.error(err); res.status(500).json({ error: 'Server error' }); });

app.listen(PORT, () => {
  console.log(`\n✅ TalentAI PRO running → http://localhost:${PORT}`);
  console.log(`🔐 Admin Panel  → http://localhost:${PORT}/admin`);
  console.log(`📡 API Base     → http://localhost:${PORT}/api\n`);
  console.log(`   Admin: admin / admin123\n`);
});

module.exports = app;
