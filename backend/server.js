const express = require('express');
const cors = require('cors');
require('dotenv').config();

const aiRoutes = require('./routes/ai');

const app = express();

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

app.use('/api/ai', aiRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, '127.0.0.1', () => {
    console.log('================================');
    console.log('GradLaunch AI Backend Started');
    console.log(`Server: http://localhost:${PORT}`);
    console.log('================================');
});