const axios = require('axios');

async function generateAIResponse(prompt) {
    if (!process.env.UNOROUTER_API_KEY) {
        throw new Error('UnoRouter API key is missing');
    }

    const response = await axios.post(
        process.env.UNOROUTER_API_URL,
        {
            model: process.env.UNOROUTER_MODEL,
            messages: [
                {
                    role: 'system',
                    content: 'You are a professional AI career guidance assistant for students.'
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            stream: false,
            max_tokens: 1500
        },
        {
            headers: {
                Authorization: `Bearer ${process.env.UNOROUTER_API_KEY}`,
                'Content-Type': 'application/json'
            },
            timeout: 60000
        }
    );

    return response.data.choices[0].message.content;
}

module.exports = generateAIResponse;