const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const { timingSafeEqual } = require('node:crypto');
require('dotenv').config();

const aiRoutes = require('./routes/ai');

const app = express();
app.use(helmet());

const isProduction = process.env.NODE_ENV === 'production' || Boolean(process.env.RENDER);
const configuredOrigins = (process.env.FRONTEND_URL ||
    (isProduction ? '' : 'http://localhost:5173'))
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean)
    .map(origin => {
        const parsedOrigin = new URL(origin);
        if (!['http:', 'https:'].includes(parsedOrigin.protocol)) {
            throw new Error('FRONTEND_URL origins must use HTTP or HTTPS.');
        }
        return parsedOrigin.origin;
    });

if (isProduction && configuredOrigins.length === 0) {
    throw new Error('FRONTEND_URL must configure at least one frontend origin.');
}

app.set('trust proxy', process.env.RENDER ? 1 : false);

const aiClientLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many AI requests from this connection. Please try again later.'
    }
});

const aiDailyLimiter = rateLimit({
    windowMs: 24 * 60 * 60 * 1000,
    limit: 50,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
        success: false,
        message: 'The daily AI usage limit for this connection has been reached.'
    }
});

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
    origin(origin, callback) {
        if (origin && configuredOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(null, false);
    }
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

app.use('/api/ai',
    aiClientLimiter,
    aiDailyLimiter,
    aiLimiter,
    (req, res, next) => {
        if (process.env.PUBLIC_AI_ACCESS === 'true') {
            return next();
        }

        const accessCode = process.env.DEMO_ACCESS_CODE;

        if (!accessCode) {
            if (isProduction) {
                return res.status(503).json({
                    success: false,
                    message: 'AI access is not configured.'
                });
            }
            return next();
        }

        const providedCode = Buffer.from(req.get('x-demo-access-code') || '');
        const configuredCode = Buffer.from(accessCode);
        if (
            providedCode.length !== configuredCode.length ||
            !timingSafeEqual(providedCode, configuredCode)
        ) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized access.'
            });
        }

        next();
    },
    aiRoutes
);

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
    console.log('================================');
    console.log('GradLaunch AI Backend Started');
    console.log(`Server: http://localhost:${PORT}`);
    console.log('================================');
});