const express = require('express');
const cors = require('cors');
const routes = require('./src/routes');

const app = express();
const PORT = process.env.PORT || 3001;

// CORS — allow localhost in dev and Vercel domain(s) in production.
// Set ALLOWED_ORIGINS on Render to your exact Vercel URL (comma-separated).
const ALLOWED = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

const ALWAYS_ALLOWED = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
];

app.use(cors({
    origin: (origin, cb) => {
        // Allow requests with no origin (curl, Postman, server-to-server)
        if (!origin) return cb(null, true);
        const allowed = [...ALWAYS_ALLOWED, ...ALLOWED];
        const ok = allowed.includes(origin)
            || /\.vercel\.app$/.test(origin);   // allow all Vercel preview URLs
        cb(ok ? null : new Error(`CORS: ${origin} not allowed`), ok);
    },
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
}));

app.use(express.json({ limit: '5mb' }));

// Routes
app.use('/', routes);

// Health check
app.get('/health', (_, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
    console.log(`\n🚀 Low-Code Backend running at http://localhost:${PORT}`);
    console.log(`   POST /generate  → AST → Java code`);
    console.log(`   POST /run       → AST → compile → run → output\n`);
});
