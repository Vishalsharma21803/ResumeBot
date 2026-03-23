const express = require('express');
const axios = require('axios');
require('dotenv').config();
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors({ origin: 'http://localhost:4200' }));


app.post('/api/gemini', async (req, res) => {
  try {
    console.log('Proxying Gemini request:', JSON.stringify(req.body, null, 2));
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      req.body
    );
    res.json(response.data);
  } catch (err) {
    console.error('Gemini API error:', err.response?.data || err.message);
    res.status(500).json({ error: 'Gemini API error', details: err.message, gemini: err.response?.data });
  }
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => console.log(`Backend proxy running on port ${PORT}`));
