const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
require('dotenv').config();

const aiRoutes = require('./routes/ai');

const app = express();
app.use(helmet());

const aiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    keyGenerator: () => 'global-ai-limit',
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many requests. Please try again later.'
    }
});

app.use(cors({
    origin: process.env.FRONTEND_URL ||
        'http://localhost:5173'
}));

app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => {
    res.json({
        success: true,
        project: 'GradLaunch AI',
        message: 'Backend server is running successfully!'
    });
});

app.get('/api/health', (req, res) => {
    res.json({
        status: 'online',
        project: 'GradLaunch AI',
        backend: 'Running',
        aiIntegration: process.env.UNOROUTER_API_KEY
            ? 'Configured - testing required'
            : 'API key pending'
    });
});

app.use('/api/ai', (req, res, next) => {
    const accessCode = process.env.DEMO_ACCESS_CODE;

    if (!accessCode) {
        if (process.env.RENDER || process.env.NODE_ENV === 'production') {
            return res.status(503).json({
                success: false,
                message: 'AI access is not configured.'
            });
        }
        return next();
    }

    if (req.get('x-demo-access-code') !== accessCode) {
        return res.status(401).json({
            success: false,
            message: 'Unauthorized access.'
        });
    }

    next();
}, aiLimiter, aiRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
    console.log('================================');
    console.log('GradLaunch AI Backend Started');
    console.log(`Server: http://localhost:${PORT}`);
    console.log('================================');
});