# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**AI Chat Application** - React + Vite 기반의 Claude AI 채팅 애플리케이션입니다.
OpenRouter API를 통해 Claude 모델과 통신하며, 안전한 API 키 관리를 구현했습니다.

**Tech Stack**:
- Frontend: React 18.2 + Vite 5
- API: OpenRouter (Claude 3.5 Sonnet)
- Styling: Vanilla CSS (반응형)
- State: React Hooks (useState, useRef, useEffect)

## Setup and Installation

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev

# 프로덕션 빌드
npm run build

# 빌드 미리보기
npm run preview
```

개발 서버는 기본적으로 `http://localhost:3000`에서 실행됩니다.

## Project Structure

```
study-04/
├── .env                      # 환경 변수 (API 키 포함, git 무시됨)
├── .env.example              # 환경 변수 템플릿
├── .gitignore                # git 무시 패턴
├── CLAUDE.md                 # 이 파일
├── SETUP_GUIDE.md            # 상세 설정 가이드
├── package.json              # 프로젝트 의존성
├── vite.config.js            # Vite 설정
├── index.html                # HTML 진입점
└── src/
    ├── main.jsx              # React 앱 초기화
    ├── App.jsx               # 메인 애플리케이션 컴포넌트
    ├── index.css             # 전체 스타일 (반응형)
    └── utils/
        └── openrouter.js     # OpenRouter API 클라이언트
```

## Key Files & Architecture

### .env (환경 변수 설정)

```env
VITE_OPENROUTER_API_KEY=sk-or-v1-...
VITE_OPENROUTER_BASE_URL=https://api.openrouter.ai/api/v1
VITE_OPENROUTER_MODEL=claude-3.5-sonnet
VITE_APP_ENV=development
```

- **VITE_ 접두사**: Vite가 클라이언트에 노출할 환경 변수 (빌드 시 번들에 포함)
- `.env` 파일은 Git에 커밋되지 않음 (`.gitignore` 설정)
- `.env.example`로 필요한 변수 명시

### src/utils/openrouter.js (API 통합)

**핵심 함수**:
- `sendMessage(messages, options)` - 일반 메시지 전송
- `streamMessage(messages, onChunk, options)` - 스트리밍 응답
- `getAvailableModels()` - 사용 가능한 모델 조회
- `validateApiKey()` - API 키 검증

**보안 특징**:
- 환경 변수에서만 API 키 읽음
- 입력 검증 (메시지 배열 확인)
- 에러 처리 (민감한 정보 노출 방지)
- API 키 존재 여부 사전 확인

**사용 예제**:
```javascript
import { sendMessage } from './utils/openrouter';

const result = await sendMessage([
  { role: 'user', content: '안녕하세요!' }
], {
  temperature: 0.7,
  maxTokens: 2048,
  onError: (err) => console.error(err)
});

if (result.success) {
  console.log(result.content); // 응답 텍스트
} else {
  console.error(result.error);
}
```

### src/App.jsx (메인 컴포넌트)

**상태 관리**:
- `messages` - 채팅 메시지 배열 (role: 'user'|'assistant', content)
- `input` - 입력창 텍스트
- `loading` - API 요청 중 상태
- `error` - 에러 메시지
- `apiKeyValid` - API 키 유효성

**핵심 함수**:
- `handleSubmit()` - 메시지 전송 처리
- `useEffect()` - API 키 검증 및 자동 스크롤

**동작 흐름**:
1. 페이지 로드 → API 키 검증 (`validateApiKey()`)
2. 사용자 입력 → 메시지 배열에 추가 → API 호출
3. API 응답 → 어시스턴트 메시지 추가 → UI 렌더링

### src/index.css (스타일)

**반응형 디자인**:
- Desktop: 전체 너비 활용
- Mobile (≤768px): 단일 열 레이아웃, 인풋 스택

**색상 구성**:
- 그래디언트: 보라색 (#667eea → #764ba2)
- 사용자 메시지: 그래디언트 배경
- 어시스턴트 메시지: 회색 배경 + 왼쪽 보라색 테두리
- 에러: 연한 빨간색 배경

**에니메이션**:
- 메시지 슬라이드인 (`slideIn`)
- 로딩 점 바운스 (`bounce`)

## Common Development Tasks

### 새 메시지 기능 추가

```javascript
// src/App.jsx에서 handleSubmit 수정
const handleSubmit = async (e) => {
  // 1. 사용자 입력 검증
  // 2. 메시지 배열에 추가
  // 3. sendMessage() 또는 streamMessage() 호출
  // 4. 응답 처리
};
```

### 다른 모델 사용

```javascript
// src/App.jsx에서 sendMessage 호출 시
const result = await sendMessage(apiMessages, {
  model: 'openai/gpt-4', // 또는 'google/gemma-4-26b-it:free'
  temperature: 0.5,
  maxTokens: 2048
});
```

### 스트리밍 응답 구현

```javascript
// 실시간으로 응답 받기
let fullContent = '';
await streamMessage(apiMessages, (chunk) => {
  fullContent += chunk;
  setMessages(prev => {
    const updated = [...prev];
    updated[updated.length - 1].content = fullContent;
    return updated;
  });
});
```

### 에러 처리 개선

```javascript
// src/App.jsx에서 에러 콜백 추가
const result = await sendMessage(apiMessages, {
  onError: (error) => {
    if (error.message.includes('401')) {
      setError('API 키가 유효하지 않습니다');
    } else if (error.message.includes('429')) {
      setError('요청 제한 초과. 잠시 후 다시 시도하세요.');
    } else {
      setError(error.message);
    }
  }
});
```

## Security Best Practices

### ✅ 현재 구현된 보안 조치

1. **환경 변수 격리**: API 키는 `.env`에서만 읽음
2. **입력 검증**: 메시지 배열 유효성 확인
3. **에러 처리**: 민감한 정보 노출 방지
4. **Git 무시**: `.gitignore`에 `.env` 등록
5. **API 키 검증**: 앱 로드 시 유효성 확인

### 🔒 배포 전 체크리스트

- [ ] `.env` 파일이 `.gitignore`에 등록됨
- [ ] 소스 코드에 API 키 하드코딩 없음
- [ ] 에러 로그에서 전체 응답 노출 안 함
- [ ] HTTPS를 통한 통신만 사용
- [ ] 입력값 새니타이제이션 (XSS 방지)
- [ ] API 요청 타임아웃 설정
- [ ] 프로덕션 환경 변수 별도 설정

### 📝 자세한 가이드

더 자세한 보안 정보는 `SETUP_GUIDE.md` 참고

## Development Tips

### CSS 작업 시
- 반응형: 768px 중단점 사용
- 색상: 그래디언트 배경으로 현대적 UI
- 에니메이션: `@keyframes` 사용

### React 작업 시
- 메시지 구조: `{ role: 'user'|'assistant', content }`
- 상태 업데이트: setState 또는 useRef 활용
- 자동 스크롤: `useRef`와 `scrollIntoView()` 활용

### API 호출 시
- 항상 `try-catch` 사용
- 에러 콜백 제공
- 입력값 검증 필수

## Testing

### 수동 테스트
1. 개발 서버 실행: `npm run dev`
2. 메시지 입력 → 전송 테스트
3. 다양한 모델 테스트
4. 모바일 반응형 테스트 (DevTools)
5. API 키 오류 시나리오 테스트

### 에러 시나리오
- API 키 없음 → "API 키가 유효하지 않습니다" 표시
- API 키 잘못됨 → "메시지 전송 중 오류" 표시
- 네트워크 오류 → 에러 메시지 표시

## Notes

- **성능**: 메시지 히스토리가 길어지면 토큰 수 증가 → `maxTokens` 조절 필요
- **비용**: OpenRouter는 API 호출량에 따라 비용 청구 → 사용량 모니터링 권장
- **모델**: Claude 3.5 Sonnet 기본 설정, 필요시 변경 가능
- **스트리밍**: 긴 응답은 `streamMessage()` 사용으로 UX 개선

## 추가 리소스

- [OpenRouter 공식 문서](https://openrouter.ai/docs)
- [Claude API 가이드](https://docs.anthropic.com/)
- [Vite 환경 변수 설정](https://vitejs.dev/guide/env-and-mode.html)
- [React Hooks 문서](https://react.dev/reference/react)
