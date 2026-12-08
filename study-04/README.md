# 🍳 AI Recipe Assistant (AI 레시피 추천 애플리케이션)

냉장고 사진을 분석하여 재료를 인식하고, AI를 활용해 맞춤형 레시피를 추천하는 웹 애플리케이션입니다.

## ✨ 주요 기능

### **Step 1: 냉장고 사진 분석 🧊**
- 냉장고 사진을 업로드하여 재료 자동 인식
- Google Gemma 3.1 AI 모델을 활용한 고정확도 분석
- 인식된 재료를 카테고리별로 분류
- 재료 목록에서 선택적으로 수정 가능

### **Step 2: AI 레시피 추천 🍳**
- 식별된 재료를 기반으로 3가지 레시피 추천
- DeepSeek AI를 활용한 맞춤형 레시피 생성
- 조리 난이도별 레시피 필터링
- 조리시간순 정렬 기능
- 단계별 조리 방법 가이드
- 조리팁 및 영양 정보 제공

### **Step 3: 프로필 및 저장 기능 👤**
- 사용자 프로필 관리 (사용자명, 이메일, 가입일)
- 요리 선호도 설정 (식단 타입, 요리 수준, 선호 요리 카테고리)
- 저장한 레시피 목록 조회
- 레시피 평점 및 메모 기능
- 요리 완료 추적 및 통계

### **추가 기능**
- **직접 입력**: 냉장고 분석을 건너뛰고 재료를 직접 입력하여 레시피 생성
- **AI 채팅**: Claude AI와 함께 요리에 대해 자유롭게 대화
- 🔐 안전한 API 키 관리 (환경 변수 사용)
- 📱 반응형 디자인 (모바일/태블릿/데스크톱)
- ⚡ Vite를 통한 빠른 개발 환경
- 🎯 깔끔한 UI/UX
- 🛡️ 입력 검증 및 에러 처리

## 🛠️ 기술 스택

| 항목 | 버전/종류 |
|------|---------|
| **프론트엔드** | React 18.2 + Vite 5 |
| **API** | OpenRouter (Google Gemma, DeepSeek) |
| **상태 관리** | React Hooks (useState, useRef) |
| **데이터 저장** | LocalStorage (사용자 프로필, 저장된 레시피) |
| **스타일링** | Vanilla CSS (반응형 디자인) |
| **프록시 서버** | Express.js (Node.js) |

## 🚀 빠른 시작

### 1. 의존성 설치
```bash
npm install
```

### 2. 환경 변수 설정
`.env` 파일을 프로젝트 루트에 생성하고 다음 내용을 입력:
```env
VITE_OPENROUTER_API_KEY=sk-or-v1-your-api-key-here
VITE_OPENROUTER_BASE_URL=https://api.openrouter.ai/api/v1
VITE_OPENROUTER_MODEL=claude-3.5-sonnet
VITE_APP_ENV=development
```

**API 키 발급:**
1. https://openrouter.ai 접속
2. 계정 가입/로그인
3. API Keys 섹션에서 새 키 생성
4. `.env` 파일에 저장

### 3. 개발 서버 실행

```bash
# 개발 서버 시작 (http://localhost:3000)
npm run dev

# (별도 터미널) 프록시 서버 시작 (http://localhost:3001)
npm run server
```

브라우저에서 `http://localhost:3000` 접속

## 📂 프로젝트 구조

```
study-04/
├── .env                              # 환경 변수 (git 무시됨)
├── .env.example                      # 환경 변수 템플릿
├── .gitignore                        # git 무시 파일
├── package.json                      # 프로젝트 의존성
├── vite.config.js                    # Vite 설정
├── server.cjs                        # Express 프록시 서버
├── index.html                        # HTML 진입점
├── README.md                         # 이 파일
│
└── src/
    ├── main.jsx                      # React 초기화
    ├── App.jsx                       # 메인 애플리케이션 컴포넌트
    ├── index.css                     # 글로벌 스타일
    │
    ├── components/
    │   ├── ImageUpload.jsx           # 이미지 업로드 (Step 1)
    │   ├── AnalysisProgress.jsx      # 로딩 상태 표시
    │   ├── IngredientsList.jsx       # 인식된 재료 목록
    │   ├── RecipeInput.jsx           # 직접 입력 폼
    │   ├── RecipeList.jsx            # 레시피 목록 (필터/정렬)
    │   ├── RecipeDetail.jsx          # 레시피 상세보기
    │   ├── UserProfile.jsx           # 사용자 프로필 (Step 3)
    │   └── SavedRecipes.jsx          # 저장된 레시피 목록
    │
    ├── utils/
    │   ├── imageValidator.js         # 이미지 유효성 검사
    │   ├── imageAnalyzer.js          # 이미지 분석 (Gemma)
    │   ├── recipeGenerator.js        # 레시피 생성 (DeepSeek)
    │   ├── openrouter.js             # OpenRouter API 클라이언트
    │   └── storageManager.js         # LocalStorage 관리 (Step 3)
    │
    └── styles/
        ├── imageUpload.css           # Step 1 스타일
        ├── recipe.css                # Step 2 스타일
        └── profile.css               # Step 3 스타일
```

## 💾 데이터 저장

모든 사용자 데이터는 **브라우저의 LocalStorage**에 저장됩니다:

```javascript
{
  user: {
    userId: "user_...",
    username: "사용자_...",
    email: null,
    preferences: {
      dietType: "무관",
      cookingLevel: "중급",
      favoriteCategories: [],
      allergies: []
    },
    stats: {
      totalRecipesSaved: 3,
      totalCookings: 5,
      favoriteRecipes: 2
    }
  },
  recipes: [
    {
      recipeId: "recipe_...",
      name: "파스타",
      difficulty: "중급",
      cookTime: "20",
      savedAt: "2024-01-01T12:00:00.000Z",
      rating: 4.5,
      notes: "맛있었어요!",
      cooked: true,
      cookedDates: ["2024-01-01T..."]
    }
  ]
}
```

## 🔐 보안

이 프로젝트는 다음과 같은 보안 조치를 구현했습니다:

1. **API 키 격리**: `.env` 파일에 저장 → Git 무시
2. **입력 검증**: 이미지 파일 형식, 크기 검증
3. **에러 처리**: 민감한 정보 노출 방지
4. **API 키 검증**: 앱 로드 시 키 유효성 확인

### ⚠️ 주의사항

- `.env` 파일을 절대 Git에 커밋하지 마세요
- 소스 코드에 API 키를 하드코딩하지 마세요
- 배포 전에 환경 변수를 다시 확인하세요

## 📚 사용 방법

### Step 1: 냉장고 분석하기

1. 홈페이지에서 **"🧊 냉장고 분석"** 카드 클릭
2. 냉장고 사진 업로드 (드래그 또는 클릭)
3. AI가 재료 분석 (약 10-30초)
4. 인식된 재료 확인 및 수정
5. **"레시피 추천받기"** 버튼 클릭

### Step 2: 레시피 선택하기

1. 추천된 3가지 레시피 확인
2. 원하는 레시피 클릭
3. 단계별 조리 방법 확인
4. 필요한 재료 체크리스트 활용
5. **"💾 레시피 저장"** 버튼으로 저장

### Step 3: 프로필 관리하기

1. 홈페이지에서 **"👤 내 프로필"** 버튼 클릭
2. 프로필 정보 및 통계 확인
3. **"📚 저장한 레시피 보기"** 클릭
4. 저장된 레시피 목록 조회
5. 필터(전체/미요리/완료) 및 정렬(저장순/별점순) 활용

### 직접 입력 사용하기

1. 홈페이지에서 **"📝 직접 입력"** 카드 클릭
2. 재료 카테고리 선택 후 입력
3. **"재료 추가"** 버튼으로 추가
4. **"레시피 추천받기"** 버튼 클릭
5. 추천된 레시피 선택 및 저장

## 🛠️ 개발 명령어

```bash
# 개발 서버 실행 (포트 3000)
npm run dev

# 프록시 서버 실행 (포트 3001, 별도 터미널에서)
npm run server

# 프로덕션 빌드
npm run build

# 빌드 결과 미리보기
npm run preview
```

## ⚠️ 작동하지 않는 이유 및 현재 상태

### 🔴 주요 문제: DNS 오류

애플리케이션은 **정상적으로 실행되지만 API 호출 단계에서 오류**가 발생합니다.

#### 오류 메시지
```
Error: getaddrinfo ENOTFOUND api.openrouter.ai
```

#### 작동 상태

| 기능 | 상태 | 설명 |
|------|------|------|
| **UI/UX** | ✅ 완성 | 모든 페이지 및 컴포넌트 정상 렌더링 |
| **로컬 데이터 저장** | ✅ 완성 | LocalStorage에 프로필 및 레시피 저장 |
| **이미지 업로드** | ✅ 준비됨 | 파일 선택 및 미리보기 기능 작동 |
| **API 호출** | ❌ 차단됨 | DNS 오류로 외부 API 접근 불가 |
| **이미지 분석** | ❌ 차단됨 | API 호출 실패로 인해 작동 불가 |
| **레시피 생성** | ❌ 차단됨 | API 호출 실패로 인해 작동 불가 |

#### 원인 분석

이 오류는 **컴퓨터가 `api.openrouter.ai` 도메인을 찾지 못하는 DNS 해석 문제**입니다. 가능한 원인:

1. **ISP/네트워크 차단**: 특정 외부 API 호출 차단
2. **방화벽 설정**: Windows Defender 또는 보안 소프트웨어 차단
3. **DNS 필터링**: 로컬 DNS 서버의 도메인 필터링
4. **라우터 설정**: 공유기 차원의 접근 제한
5. **프록시/VPN**: 회사/학교 네트워크 제한

### 🔧 해결 시도 방법

**1️⃣ Windows DNS 설정 변경**
```powershell
# 관리자 권한으로 PowerShell 실행
netsh interface ip set dns "Wi-Fi" static 8.8.8.8
netsh interface ip add dns "Wi-Fi" 8.8.4.4
```

**2️⃣ VPN 사용**
- Google One VPN, ExpressVPN, NordVPN 등의 VPN 서비스 사용
- VPN 연결 후 애플리케이션 재실행

**3️⃣ 모바일 핫스팟 사용**
- 휴대폰 모바일 데이터를 개인용 핫스팟으로 공유
- 모바일 핫스팟을 통해 PC 연결
- 애플리케이션 재실행

**4️⃣ 다른 네트워크 사용**
- 카페, 대학 도서관 등 다른 Wi-Fi 네트워크 사용
- 모바일 핫스팟으로 연결 후 테스트

**5️⃣ 프록시 서버 설정**
```bash
# 환경 변수 설정 (Windows)
set HTTP_PROXY=http://proxy-server:port
set HTTPS_PROXY=http://proxy-server:port
npm run dev
```

**6️⃣ 방화벽 예외 추가**
- Windows Defender 방화벽 → 앱 허용 → Node.js, npm 추가
- 보안 소프트웨어 설정에서 OpenRouter API 차단 해제

## 📦 의존성

- **react** ^18.2.0 - UI 라이브러리
- **react-dom** ^18.2.0 - React 렌더링
- **vite** ^5.0.0 - 빌드 도구
- **@vitejs/plugin-react** ^4.2.0 - Vite React 플러그인
- **express** ^4.18.0 - 프록시 서버
- **cors** ^2.8.5 - CORS 미들웨어

## 🧪 테스트 및 검증

### UI 테스트
모든 UI 컴포넌트가 정상적으로 렌더링됩니다:
- ✅ 홈페이지 (3개 기능 카드)
- ✅ 이미지 업로드 화면
- ✅ 직접 입력 폼
- ✅ 프로필 페이지
- ✅ 저장된 레시피 목록
- ✅ AI 채팅 화면

### 로컬 데이터 테스트
1. 더미 데이터로 레시피 저장 테스트 가능
2. LocalStorage에서 데이터 조회 가능
3. 프로필 정보 저장 및 로드 가능

## 📖 추가 리소스

- [React 공식 문서](https://react.dev)
- [Vite 공식 문서](https://vitejs.dev)
- [OpenRouter API 가이드](https://openrouter.ai/docs)
- [LocalStorage API](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)

## 📋 주요 API 모델

### Step 1: 이미지 분석
- **모델**: `google/gemma-3-27b-it:free`
- **목적**: 냉장고 사진에서 재료 추출
- **입력**: Base64 인코딩된 이미지
- **출력**: 재료 목록 (JSON 형식)

### Step 2: 레시피 생성
- **모델**: `deepseek/deepseek-chat-v3.1:free`
- **목적**: 재료 기반 레시피 생성
- **입력**: 재료 목록
- **출력**: 3가지 레시피 (JSON 형식)

## 🎓 학습 목표

이 프로젝트를 통해 다음을 학습할 수 있습니다:

- **React**: 컴포넌트 기반 UI 개발
- **Vite**: 고속 번들링 및 개발 서버
- **OpenRouter API**: 다양한 AI 모델 활용
- **LocalStorage**: 클라이언트 사이드 데이터 저장
- **CSS 반응형 디자인**: 모바일/태블릿/데스크톱 대응

## 📞 문제 해결

### Q: "API 키가 유효하지 않습니다" 오류
**A**: 
- `.env` 파일에 올바른 API 키가 입력되었는지 확인
- OpenRouter에서 새 키 생성 후 `.env` 파일 업데이트
- 개발 서버 재시작 (`npm run dev`)

### Q: 파일 업로드 후 로딩 중단됨
**A**: 
- DNS 오류 발생 (위의 해결 시도 방법 참고)
- 브라우저 콘솔에서 오류 메시지 확인
- 네트워크 탭에서 API 요청 상태 확인

### Q: 저장한 레시피가 사라짐
**A**: 
- 브라우저 쿠키/캐시 삭제 시 LocalStorage도 삭제될 수 있음
- 브라우저 개발자 도구 → Application → Local Storage에서 데이터 확인
- 캐시 삭제 시 "쿠키 및 기타 사이트 데이터" 옵션 미선택

---

**마지막 업데이트**: 2026년 12월 8일

**주의**: OpenRouter API는 사용량에 따라 비용이 청구됩니다.
대시보드에서 사용량을 모니터링하세요.
