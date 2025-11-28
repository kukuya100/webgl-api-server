// src/index.js
require('dotenv').config();  // .env 사용

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();

const PORT = process.env.PORT || 8181;
const MONGO_URI = process.env.MONGO_URI; // 없으면 DB 연결 스킵

// ---------- 1) 미들웨어 ----------
app.use(cors({
  origin: [
    'http://localhost:3000',                 // 개발용 (원하면 삭제해도 됨)
    'https://your-netlify-app.netlify.app', // 나중에 실제 Netlify 주소로 교체
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
}));

app.use(express.json()); // JSON body 파싱

// ---------- 2) MongoDB 연결 (옵션: MONGO_URI 있을 때만) ----------
if (MONGO_URI) {
  mongoose.connect(MONGO_URI)
    .then(() => console.log('✅ MongoDB connected'))
    .catch(err => console.error('❌ MongoDB connection error:', err));
} else {
  console.log('ℹ️ MONGO_URI not set, skipping MongoDB connection');
}

// 샘플 스키마/모델 (나중에 쓰게 될 것)
const SampleSchema = new mongoose.Schema({
  message: String,
  createdAt: { type: Date, default: Date.now },
});
const Sample = mongoose.model('Sample', SampleSchema);

// ---------- 3) 라우트 ----------
app.get('/api/health', (req, res) => {
  res.json({ ok: true, message: 'Server is running' });
});

app.post('/api/message', async (req, res) => {
  try {
    if (!MONGO_URI) {
      return res.status(500).json({ ok: false, error: 'DB not configured' });
    }

    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ ok: false, error: 'message is required' });
    }

    const doc = await Sample.create({ message });
    res.json({ ok: true, data: doc });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: 'Server error' });
  }
});

// ---------- 4) 서버 시작 ----------
app.listen(PORT, () => {
  console.log(`🚀 API server running on port ${PORT}`);
});
