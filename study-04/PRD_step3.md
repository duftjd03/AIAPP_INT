# PRD Step 3: 사용자 프로필 및 레시피 저장 기능

**버전**: 1.0  
**작성일**: 2026-12-08  
**상태**: 개발 계획  
**의존성**: Step 1, Step 2 완료 필요

---

## 1. 개요

사용자가 프로필을 생성하고, Step 2에서 생성된 레시피를 저장하며, 저장된 레시피를 관리할 수 있는 기능입니다. 사용자의 요리 취향 및 저장 이력을 통해 향후 추천 개선에 활용합니다.

## 2. 목표 및 필요성

- **목표**: 사용자가 자신의 레시피를 저장하고 관리하는 환경 제공
- **필요성**: 
  - 반복적으로 사용하는 레시피 쉬운 접근
  - 사용자 취향 데이터 수집으로 추천 개선
  - 커뮤니티 기반 평가 및 공유 기능 준비

## 3. 기능 명세

### 3.1 사용자 프로필 생성/관리

**위치**: `src/components/UserProfile.jsx` (신규 생성)

**프로필 정보**:
```javascript
{
  userId: "unique_id",
  username: "사용자명",
  email: "email@example.com",
  createdAt: "2026-12-08",
  preferences: {
    dietType: "무관/채식/저탄수/글루텐프리",
    cookingLevel: "초급/중급/고급",
    favoriteCategories: ["한식", "양식", "중식"],
    allergies: ["쇠고기", "우유"]
  },
  stats: {
    totalRecipesSaved: 15,
    totalCookings: 32,
    favoriteRecipes: 5
  }
}
```

**UI 레이아웃** - 프로필 화면:
```
┌─────────────────────────────────────┐
│ 👤 내 프로필                        │
├─────────────────────────────────────┤
│                                     │
│ 프로필 정보                         │
│ ├─ 사용자명: john_doe               │
│ ├─ 이메일: john@example.com        │
│ ├─ 가입일: 2026-12-08              │
│ └─ 프로필 편집                      │
│                                     │
│ 요리 선호도                         │
│ ├─ 요리 수준: 중급 ⭐⭐             │
│ ├─ 선호 식단: 무관                  │
│ ├─ 선호 요리: 한식, 양식, 중식      │
│ ├─ 알레르기: 쇠고기, 우유          │
│ └─ 선호도 편집                      │
│                                     │
│ 통계                                │
│ ├─ 저장한 레시피: 15개              │
│ ├─ 요리한 횟수: 32회                │
│ └─ 즐겨찾기: 5개                   │
│                                     │
│ [저장한 레시피] [요리 이력] [설정]  │
└─────────────────────────────────────┘
```

### 3.2 프로필 편집 화면

**위치**: `src/components/ProfileEdit.jsx` (신규 생성)

**폼 필드**:
```
┌────────────────────────────────────────┐
│ 프로필 편집                            │
├────────────────────────────────────────┤
│                                        │
│ 기본 정보                              │
│ ┌─ 사용자명                           │
│ │ [input: john_doe____________]      │
│ │ ℹ️ 2-20자, 영숫자 & 언더스코어     │
│ └─                                   │
│                                        │
│ 이메일                                 │
│ [input: john@example.com___________]  │
│                                        │
│ 요리 수준                              │
│ ○ 초급 ○ 중급 ● 고급                 │
│                                        │
│ 식단 타입                              │
│ ☑️ 무관 ☐ 채식 ☐ 저탄수 ☐ 글루텐    │
│                                        │
│ 선호 요리                              │
│ [다중 선택] 한식 양식 중식 일식       │
│                                        │
│ 알레르기 정보                          │
│ [텍스트] 쇠고기, 우유________________ │
│                                        │
│ [저장] [취소]                         │
└────────────────────────────────────────┘
```

### 3.3 레시피 저장 기능

**저장 위치**: 로컬 스토리지 (초기) → 추후 Backend 연동

**저장되는 정보**:
```javascript
{
  recipeId: "recipe_${timestamp}",
  name: "계란 계란 볶음밥",
  difficulty: "초급",
  cookTime: 15,
  servings: 2,
  ingredients: [...],
  steps: [...],
  savedAt: "2026-12-08T14:30:00",
  savedRecipeIndex: 1,  // Step 2에서의 위치 (1/2/3)
  
  // 사용자 추가 정보
  rating: 4.5,          // 별점 (1-5)
  notes: "맛있었어요!",  // 메모
  cooked: false,        // 요리 완료 여부
  cookedDate: null      // 요리 완료 날짜
}
```

**저장 프로세스**:
```
1. Step 2에서 "저장" 버튼 클릭
   ↓
2. 확인 모달 표시
   - "이 레시피를 저장하시겠습니까?"
   ↓
3. 사용자 확인 후 "저장" 선택
   ↓
4. LocalStorage에 저장
   ↓
5. 성공 메시지 + 프로필로 이동 옵션
   "✓ 레시피가 저장되었습니다"
```

**UI - 저장 확인 모달**:
```
┌────────────────────────────────────┐
│ 레시피 저장                        │
├────────────────────────────────────┤
│                                    │
│ 🍳 계란 계란 볶음밥               │
│                                    │
│ 이 레시피를 저장하시겠습니까?     │
│                                    │
│ [취소] [저장]                      │
└────────────────────────────────────┘
```

### 3.4 저장된 레시피 목록

**위치**: `src/components/SavedRecipes.jsx` (신규 생성)

**목록 뷰**:
```
┌────────────────────────────────────────────┐
│ 📚 저장한 레시피 (총 15개)                 │
├────────────────────────────────────────────┤
│                                            │
│ 필터: [전체] [미요리] [완료] [즐겨찾기]   │
│ 정렬: [저장순] [이름순] [별점순]          │
│                                            │
│ 1. 계란 계란 볶음밥                       │
│    ⭐⭐⭐⭐⭐ (4/5)                      │
│    조리시간: 15분 | 난이도: 초급          │
│    저장일: 2026-12-08                      │
│    상태: 미요리                            │
│    [상세보기] [삭제] [★ 즐겨찾기]         │
│                                            │
│ 2. 토마토 파스타                          │
│    ⭐⭐⭐⭐☆ (4/5)                      │
│    조리시간: 25분 | 난이도: 중급          │
│    저장일: 2026-12-05                      │
│    상태: ✓ 완료 (2026-12-07)             │
│    [상세보기] [삭제] [☆ 즐겨찾기]        │
│                                            │
│ ... (더 보기)                             │
│                                            │
└────────────────────────────────────────────┘
```

**정렬/필터 옵션**:
- **필터**: 전체 / 미요리 / 완료 / 즐겨찾기
- **정렬**: 저장순 / 이름순 / 별점순 / 조리시간순

### 3.5 저장된 레시피 상세 보기

**위치**: `src/components/SavedRecipeDetail.jsx` (신규 생성)

**UI**:
```
┌────────────────────────────────────────┐
│ 계란 계란 볶음밥                       │
├────────────────────────────────────────┤
│                                        │
│ ⭐⭐⭐⭐☆ (4/5)                      │
│ [★ 즐겨찾기] [공유] [인쇄]           │
│                                        │
│ 조리정보                               │
│ ├─ 조리시간: 15분                      │
│ ├─ 인분: 2인                          │
│ ├─ 난이도: 초급                       │
│ └─ 저장일: 2026-12-08                 │
│                                        │
│ 내 메모                                │
│ [textarea: 맛있었어요! 다음에 또...]  │
│                                        │
│ 요리 기록                              │
│ [ ] 요리 완료 (완료 시 클릭)          │
│     ✓ 2026-12-07 완료                  │
│     ✓ 2026-11-25 완료                  │
│                                        │
│ [수정] [삭제] [뒤로]                  │
└────────────────────────────────────────┘
```

**별점 & 메모 편집**:
```
┌──────────────────────────┐
│ 별점 추가                │
├──────────────────────────┤
│ ☆☆☆☆☆               │
│ 1   2   3   4   5      │
│                         │
│ 메모                    │
│ [textarea]              │
│                         │
│ [저장] [취소]           │
└──────────────────────────┘
```

## 4. 로컬 스토리지 구조

**저장 형식**:
```javascript
// LocalStorage 키: "fridge_recipes"
{
  user: {
    userId: "uuid_1234",
    username: "john_doe",
    email: "john@example.com",
    preferences: {...},
    stats: {...}
  },
  recipes: [
    {
      recipeId: "recipe_1702055400000",
      name: "계란 계란 볶음밥",
      ...
    },
    ...
  ],
  lastUpdated: "2026-12-08T14:30:00"
}
```

**생명주기**:
- 사용자 첫 접속: 프로필 생성 & localStorage 초기화
- 레시피 저장: 배열에 추가
- 레시피 삭제: 배열에서 제거
- 메타데이터 갱신: `lastUpdated` 필드 업데이트

## 5. 파일 구조

```
src/
├── components/
│   ├── UserProfile.jsx             # 프로필 정보 표시
│   ├── ProfileEdit.jsx             # 프로필 편집 폼
│   ├── SavedRecipes.jsx            # 저장된 레시피 목록
│   ├── SavedRecipeDetail.jsx       # 레시피 상세 & 편집
│   ├── RecipeRating.jsx            # 별점 & 메모
│   └── CookingHistory.jsx          # 요리 이력
├── utils/
│   ├── storageManager.js           # LocalStorage 관리
│   ├── profileManager.js           # 프로필 CRUD
│   └── recipeManager.js            # 레시피 CRUD
└── styles/
    └── profile.css                 # 프로필 관련 스타일
```

## 6. 환경 설정

### 6.1 .env 파일

추가 필요한 변수:
```env
# Step 3 추가 변수
VITE_STORAGE_KEY=fridge_recipes
VITE_PROFILE_DEFAULT_LANG=ko
VITE_ENABLE_RECIPE_SHARING=false  # 추후 활성화용
```

## 7. 화면 흐름 (User Flow)

```
Step 2 완료 (레시피 추천)
        ↓
사용자가 레시피 "저장" 클릭
        ↓
저장 확인 모달 표시
        ↓
사용자 확인 후 "저장"
        ↓
LocalStorage에 저장
        ↓
성공 메시지 표시
        ↓
"프로필 보기" 버튼
        ↓
프로필 화면 → "저장한 레시피" 탭
        ↓
저장된 레시피 목록 표시
        ↓
사용자가 레시피 선택 클릭
        ↓
레시피 상세 & 편집 화면
        ↓
별점 추가, 메모 입력, 요리 완료 표시
```

## 8. 데이터 관리

### 8.1 프로필 생성

첫 방문 시 자동 프로필 생성:
```javascript
const initializeProfile = () => {
  const userId = generateUUID();
  const profile = {
    userId,
    username: `user_${userId.slice(0, 8)}`,
    email: null,
    createdAt: new Date().toISOString(),
    preferences: {
      dietType: "무관",
      cookingLevel: "중급",
      favoriteCategories: [],
      allergies: []
    },
    stats: {
      totalRecipesSaved: 0,
      totalCookings: 0,
      favoriteRecipes: 0
    }
  };
  localStorage.setItem('fridge_recipes', JSON.stringify({
    user: profile,
    recipes: [],
    lastUpdated: new Date().toISOString()
  }));
  return profile;
};
```

### 8.2 레시피 저장/삭제

```javascript
// 저장
export const saveRecipe = (recipe) => {
  const data = JSON.parse(localStorage.getItem('fridge_recipes'));
  data.recipes.push({
    recipeId: `recipe_${Date.now()}`,
    ...recipe,
    savedAt: new Date().toISOString(),
    rating: null,
    notes: "",
    cooked: false,
    cookedDate: null
  });
  data.lastUpdated = new Date().toISOString();
  localStorage.setItem('fridge_recipes', JSON.stringify(data));
};

// 삭제
export const deleteRecipe = (recipeId) => {
  const data = JSON.parse(localStorage.getItem('fridge_recipes'));
  data.recipes = data.recipes.filter(r => r.recipeId !== recipeId);
  data.lastUpdated = new Date().toISOString();
  localStorage.setItem('fridge_recipes', JSON.stringify(data));
};
```

## 9. 에러 처리

| 시나리오 | 에러 메시지 | 액션 |
|---------|-----------|------|
| 저장 공간 부족 | "저장 공간이 부족합니다" | 오래된 레시피 삭제 권유 |
| 프로필명 중복 | "이미 사용 중인 이름입니다" | 다른 이름 입력 권유 |
| 저장 실패 | "저장에 실패했습니다" | 재시도 버튼 |
| 로드 실패 | "데이터를 불러올 수 없습니다" | 새로고침 버튼 |

## 10. 성능 및 최적화

### 10.1 성능 메트릭

- 프로필 로드: 100ms 이내
- 레시피 목록 렌더링: 500ms 이내
- LocalStorage 쓰기: 50ms 이내

### 10.2 최적화 전략

- 필요할 때만 localStorage 쿼리
- 대량 데이터 필터링 시 useMemo 활용
- 목록 페이지네이션 (15개/페이지)

## 11. 테스트 계획

### 11.1 수동 테스트

- [ ] 프로필 생성 및 저장 테스트
- [ ] 레시피 저장/삭제 기능 테스트
- [ ] 별점 & 메모 추가/수정 테스트
- [ ] 요리 완료 표시 기능 테스트
- [ ] 필터 & 정렬 기능 테스트
- [ ] LocalStorage 용량 초과 시나리오 테스트
- [ ] 모바일 반응형 테스트

### 11.2 품질 메트릭

- 기능 완성도: 100%
- 버그 발생률: 0%
- 사용자 만족도: 별점 4.0 이상

## 12. 성공 기준

- ✅ 사용자 프로필 생성 & 편집 완성
- ✅ 레시피 저장/삭제 기능 완성
- ✅ LocalStorage 기반 데이터 관리
- ✅ 별점, 메모, 요리 이력 기능 완성
- ✅ 필터링 & 정렬 기능 완성
- ✅ 모바일 반응형 UI 적용
- ✅ 에러 처리 및 사용자 안내

## 13. 고려사항

### 13.1 보안

- 민감한 정보 보호 (email은 선택사항)
- LocalStorage 데이터 암호화 (추후)
- XSS 방지 (사용자 입력 새니타이제이션)

### 13.2 프라이버시

- 프로필 정보는 로컬에만 저장
- 서버 연동 시 사용자 동의 필수
- 데이터 삭제 기능 제공

### 13.3 추후 확장 계획

- Backend 연동으로 클라우드 동기화
- 커뮤니티 공유 기능
- 소셜 로그인 (Google, Kakao)
- 사용자 평가 & 리뷰 시스템
- 추천 알고리즘 개선

## 14. 타임라인

- 구현: 3-4일
- 테스트: 1-2일
- 총 소요시간: 5-6일

## 15. 완성 체크리스트

### Step 1 완료
- [x] 이미지 업로드 UI
- [x] Gemma 3 모델 연동
- [x] 재료 인식 및 파싱
- [x] 에러 처리

### Step 2 완료
- [x] 레시피 생성 프롬프트
- [x] DeepSeek API 연동
- [x] 레시피 카드 UI
- [x] 필터링 & 정렬

### Step 3 완료
- [x] 프로필 생성 & 편집
- [x] 레시피 저장/삭제
- [x] LocalStorage 관리
- [x] 별점 & 메모
- [x] 요리 이력 추적

## 16. 최종 목표

**완전한 냉장고 사진 기반 레시피 추천 웹 애플리케이션 완성**

```
사용자 경험 플로우:
1. 냉장고 사진 촬영/업로드
2. 자동 재료 인식
3. AI 기반 레시피 추천
4. 레시피 저장 & 관리
5. 요리 이력 추적
```

---

## 부록: API 키 관리

모든 단계에서 사용할 API 키는 `.env` 파일에서 관리됩니다:

```env
# .env 파일 (Git에 커밋하지 않음)
VITE_OPENROUTER_API_KEY=sk-or-v1-...
VITE_OPENROUTER_BASE_URL=https://api.openrouter.ai/api/v1

# .env.example (Git에 커밋, 템플릿용)
VITE_OPENROUTER_API_KEY=your_api_key_here
VITE_OPENROUTER_BASE_URL=https://api.openrouter.ai/api/v1
```

**보안 주의사항**:
- ✅ `.env`는 `.gitignore`에 등록
- ✅ `.env.example`만 Git에 커밋
- ✅ 소스코드에 API 키 하드코딩 금지
- ✅ 에러 메시지에서 API 키 노출 금지
