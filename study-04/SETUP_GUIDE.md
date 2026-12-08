# OpenRouter API 안전 설정 가이드

## 📋 목차
1. [환경 설정](#환경-설정)
2. [프로젝트 시작](#프로젝트-시작)
3. [API 키 보안](#api-키-보안)
4. [API 사용 방법](#api-사용-방법)
5. [문제 해결](#문제-해결)

---

## 환경 설정

### 1. 의존성 설치

```bash
# study-04 디렉토리에서
npm install
```

### 2. 환경 변수 확인

`.env` 파일이 다음과 같이 설정되어 있는지 확인:

```env
VITE_OPENROUTER_API_KEY=your_api_key_here
VITE_OPENROUTER_BASE_URL=https://api.openrouter.ai/api/v1
VITE_OPENROUTER_MODEL=claude-3.5-sonnet
VITE_APP_ENV=development
```

**주의**: `.env` 파일은 Git에 커밋되면 안 됩니다. 이미 `.gitignore`에 추가되어 있습니다.

---

## 프로젝트 시작

### 개발 서버 실행

```bash
npm run dev
```

브라우저가 자동으로 `http://localhost:3000`으로 열립니다.

### 프로덕션 빌드

```bash
npm run build
npm run preview
```

---

## API 키 보안

### ✅ 안전한 구현

이 프로젝트는 다음과 같은 보안 조치를 취했습니다:

#### 1. **환경 변수 격리**
```javascript
// ✅ 안전: 환경 변수에서 읽음
const API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;
```

- `.env` 파일은 `.gitignore`에 등록됨
- 빌드 시에만 소스 코드에 포함됨
- 소스 코드에 직접 하드코딩되지 않음

#### 2. **검증 및 에러 처리**
```javascript
// API 키 존재 여부 확인
if (!API_KEY) {
  console.warn('API 키가 설정되지 않았습니다');
  // API 요청 차단
}
```

#### 3. **입력 검증**
```javascript
// 사용자 입력 검증
if (!Array.isArray(messages) || messages.length === 0) {
  throw new Error('유효하지 않은 입력');
}
```

#### 4. **에러 처리**
```javascript
try {
  // API 요청
} catch (error) {
  console.error('API 에러:', error);
  // 민감한 정보 노출 안 함
  return { success: false, error: error.message };
}
```

### ❌ 피해야 할 것들

```javascript
// ❌ 절대 하면 안 됨
const API_KEY = 'sk-or-v1-xxx'; // 하드코딩

// ❌ 절대 하면 안 됨
localStorage.setItem('api_key', apiKey); // 로컬스토리지 저장

// ❌ 절대 하면 안 됨
console.log('Full API Response:', response); // 전체 응답 로깅

// ❌ 절대 하면 안 됨
fetch('/api', { // 자체 서버 없이 클라이언트에서 직접 요청
  headers: { 'Authorization': `Bearer ${API_KEY}` }
});
```

### 🔒 추가 보안 팁

#### API 키 로테이션
1. OpenRouter 대시보드에서 새 API 키 생성
2. `.env` 파일의 `VITE_OPENROUTER_API_KEY` 업데이트
3. 개발 서버 재시작 (`npm run dev`)
4. 구 API 키 비활성화

#### 프로덕션 배포
```bash
# .env.production 파일 생성
VITE_OPENROUTER_API_KEY=production_key_here

# 프로덕션 빌드
npm run build

# 배포 환경에서 환경 변수 설정
# (Vercel, Netlify, AWS 등에서 환경 변수 추가)
```

---

## API 사용 방법

### 기본 메시지 전송

```javascript
import { sendMessage } from './utils/openrouter';

// 메시지 준비
const messages = [
  { role: 'user', content: '안녕하세요!' }
];

// API 호출
const result = await sendMessage(messages, {
  temperature: 0.7,
  maxTokens: 2048
});

if (result.success) {
  console.log('응답:', result.content);
  console.log('사용 토큰:', result.usage);
} else {
  console.error('에러:', result.error);
}
```

### 스트림 응답 (실시간)

```javascript
import { streamMessage } from './utils/openrouter';

let fullResponse = '';

await streamMessage(
  messages,
  (chunk) => {
    // 각 청크가 도착할 때마다 호출
    fullResponse += chunk;
    console.log('현재까지:', fullResponse);
  },
  {
    temperature: 0.7,
    maxTokens: 2048,
    onError: (error) => console.error('스트림 에러:', error)
  }
);

console.log('완전한 응답:', fullResponse);
```

### 대화형 상태 유지

```javascript
const [messages, setMessages] = useState([]);

const handleUserInput = async (userText) => {
  // 사용자 메시지 추가
  setMessages(prev => [...prev, { role: 'user', content: userText }]);
  
  // API 호출 (이전 메시지 포함)
  const result = await sendMessage(messages, {
    temperature: 0.7
  });
  
  if (result.success) {
    // 어시스턴트 응답 추가
    setMessages(prev => [
      ...prev,
      { role: 'assistant', content: result.content }
    ]);
  }
};
```

### 다양한 모델 사용

```javascript
// Claude 모델
const result = await sendMessage(messages, {
  model: 'claude-3.5-sonnet'
});

// 다른 모델 (OpenRouter 지원)
const result = await sendMessage(messages, {
  model: 'openai/gpt-4',
  temperature: 0.5
});

// 무료 모델
const result = await sendMessage(messages, {
  model: 'google/gemma-4-26b-it:free'
});
```

### API 키 검증

```javascript
import { validateApiKey } from './utils/openrouter';

const isValid = await validateApiKey();
if (isValid) {
  console.log('✅ API 키가 유효합니다');
} else {
  console.error('❌ API 키가 유효하지 않습니다');
}
```

### 사용 가능한 모델 조회

```javascript
import { getAvailableModels } from './utils/openrouter';

const models = await getAvailableModels();
console.log('사용 가능한 모델:', models);
```

---

## 문제 해결

### 1. "API 키가 설정되지 않았습니다" 에러

**원인**: 환경 변수가 올바르게 설정되지 않음

**해결책**:
1. `.env` 파일 확인
2. `VITE_OPENROUTER_API_KEY` 필드 확인
3. 개발 서버 재시작 (`npm run dev`)

```bash
# .env 파일 확인
cat .env
```

### 2. "401 Unauthorized" 에러

**원인**: API 키가 유효하지 않음

**해결책**:
1. OpenRouter 대시보드에서 API 키 확인
2. 복사-붙여넣기 시 공백이 없는지 확인
3. 새 API 키 생성

```bash
# .env 파일의 API 키 업데이트
VITE_OPENROUTER_API_KEY=sk-or-v1-새로운키...
```

### 3. CORS 에러

**원인**: OpenRouter가 CORS를 허용하지 않음 (클라이언트 사이드 요청)

**해결책**: 프록시 서버 또는 백엔드 API 구현

```javascript
// 백엔드 라우트 예제 (Node.js/Express)
app.post('/api/chat', async (req, res) => {
  const { messages } = req.body;
  const apiKey = process.env.OPENROUTER_API_KEY; // 서버에서만 접근
  
  const response = await fetch('https://api.openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ messages })
  });
  
  const data = await response.json();
  res.json(data);
});
```

### 4. 모델 오류 (404 Not Found)

**원인**: 지정한 모델명이 잘못됨

**해결책**:
1. `getAvailableModels()` 함수로 사용 가능한 모델 확인
2. 올바른 모델명 사용

```javascript
// 사용 가능한 모델 조회
const models = await getAvailableModels();
models.forEach(m => console.log(m.id));
```

### 5. 토큰 초과 에러

**원인**: 응답이 `max_tokens`를 초과

**해결책**:
```javascript
// maxTokens 증가
const result = await sendMessage(messages, {
  maxTokens: 4096 // 기본값: 2048
});

// 또는 메시지 히스토리 제한
const recentMessages = messages.slice(-10); // 최근 10개만
const result = await sendMessage(recentMessages, {
  maxTokens: 2048
});
```

---

## 📚 참고 자료

- [OpenRouter 공식 문서](https://openrouter.ai/docs)
- [Claude API 가이드](https://docs.anthropic.com/)
- [Vite 환경 변수](https://vitejs.dev/guide/env-and-mode.html)

---

## 🔐 보안 체크리스트

배포 전에 다음을 확인하세요:

- [ ] `.env` 파일이 `.gitignore`에 등록됨
- [ ] 소스 코드에 API 키가 하드코딩되지 않음
- [ ] 환경 변수는 `VITE_` 접두사로 시작
- [ ] 에러 메시지에서 민감한 정보 노출 안 함
- [ ] HTTPS를 통해서만 API 통신
- [ ] 사용자 입력 검증
- [ ] API 요청에 타임아웃 설정
- [ ] 레이트 리미팅 구현
- [ ] 로깅에서 전체 응답 노출 안 함

---

**마지막 업데이트**: 2026-11-03
