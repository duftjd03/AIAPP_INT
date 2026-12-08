require('dotenv').config();
const express = require('express');
const cors = require('cors');
const https = require('https');
const dns = require('dns');

// DNS 설정: Google DNS 사용 (회사/학교 DNS 문제 우회)
dns.setServers(['8.8.8.8', '8.8.4.4']);

const app = express();
const PORT = 3001;
const API_BASE_URL = 'https://api.openrouter.ai/api/v1';

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// 모델 조회 헬퍼 함수
async function fetchModels(apiKey) {
  return new Promise((resolve, reject) => {
    const options = {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
      timeout: 10000,
    };

    const request = https.request(`${API_BASE_URL}/models`, options, (response) => {
      let data = '';

      response.on('data', (chunk) => {
        data += chunk;
      });

      response.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          console.log(`✓ Models API 응답: ${response.statusCode}`);
          resolve({ status: response.statusCode, data: parsed });
        } catch (e) {
          console.error('JSON 파싱 오류:', e.message);
          console.error('응답 데이터:', data.substring(0, 500));
          resolve({ status: response.statusCode, data: { error: 'JSON 파싱 오류' } });
        }
      });
    });

    request.on('error', (error) => {
      console.error('요청 오류:', error.message);
      reject(error);
    });

    request.end();
  });
}

// OpenRouter API 모델 조회 프록시 (경로 1: /models)
app.get('/models', async (req, res) => {
  try {
    const apiKey = process.env.VITE_OPENROUTER_API_KEY;

    if (!apiKey) {
      return res.status(401).json({ error: 'API 키가 설정되지 않았습니다' });
    }

    const result = await fetchModels(apiKey);
    res.status(result.status).json(result.data);
  } catch (error) {
    console.error('API 프록시 오류:', error);
    res.status(500).json({
      error: error.message || 'API 요청 실패'
    });
  }
});

// OpenRouter API 모델 조회 프록시 (경로 2: /api/v1/models)
app.get('/api/v1/models', async (req, res) => {
  try {
    const apiKey = process.env.VITE_OPENROUTER_API_KEY;

    if (!apiKey) {
      return res.status(401).json({ error: 'API 키가 설정되지 않았습니다' });
    }

    const result = await fetchModels(apiKey);
    res.status(result.status).json(result.data);
  } catch (error) {
    console.error('API 프록시 오류:', error);
    res.status(500).json({
      error: error.message || 'API 요청 실패'
    });
  }
});

// OpenRouter API 채팅 완성 프록시
app.post('/api/v1/chat/completions', async (req, res) => {
  try {
    const apiKey = process.env.VITE_OPENROUTER_API_KEY;

    if (!apiKey) {
      return res.status(401).json({ error: 'API 키가 설정되지 않았습니다' });
    }

    const postData = JSON.stringify(req.body);

    const options = {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
      },
      timeout: 30000,
    };

    const request = https.request(`${API_BASE_URL}/chat/completions`, options, (response) => {
      let data = '';

      response.on('data', (chunk) => {
        data += chunk;
      });

      response.on('end', () => {
        if (response.statusCode !== 200) {
          return res.status(response.statusCode).json(JSON.parse(data));
        }
        res.json(JSON.parse(data));
      });
    });

    request.on('error', (error) => {
      console.error('API 프록시 오류:', error);
      res.status(500).json({
        error: error.message || 'API 요청 실패'
      });
    });

    request.write(postData);
    request.end();
  } catch (error) {
    console.error('API 프록시 오류:', error);
    res.status(500).json({
      error: error.message || 'API 요청 실패'
    });
  }
});

app.listen(PORT, () => {
  console.log(`✓ 프록시 서버 시작: http://localhost:${PORT}`);
});
