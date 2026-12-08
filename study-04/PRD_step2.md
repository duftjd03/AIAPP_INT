# PRD Step 2: AI 기반 레시피 추천 기능

**버전**: 1.0  
**작성일**: 2026-12-08  
**상태**: 개발 계획  
**의존성**: Step 1 완료 필요

---

## 1. 개요

Step 1에서 인식된 재료 목록을 바탕으로 DeepSeek Chat v3.1 모델을 사용하여 창의적이고 맛있는 레시피를 자동으로 생성하는 기능입니다.

## 2. 목표 및 필요성

- **목표**: 가용 재료로 만들 수 있는 다양한 레시피 제시
- **필요성**: 사용자가 쉽게 메뉴를 결정하고 요리하도록 지원
- **추가 가치**: 음식 낭비 감소 및 요리 창의성 증대

## 3. 기능 명세

### 3.1 레시피 생성 프롬프트

**모델**: `deepseek/deepseek-chat-v3.1:free`

**입력**: Step 1에서 얻은 재료 목록
```javascript
{
  ingredients: [
    { name: "당근", quantity: "2개", category: "채소" },
    { name: "계란", quantity: "6개", category: "육류" },
    // ... 더 많은 재료
  ],
  total_count: 12
}
```

### 3.2 API 호출 구조

**위치**: `src/utils/recipeGenerator.js` (신규 생성)

```javascript
export const generateRecipes = async (
  ingredients, 
  preferences = {}, 
  onProgress
) => {
  const ingredientList = ingredients
    .map(ing => `- ${ing.name} (${ing.quantity})`)
    .join('\n');

  const response = await fetch(
    `${import.meta.env.VITE_OPENROUTER_BASE_URL}/chat/completions`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${import.meta.env.VITE_OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'deepseek/deepseek-chat-v3.1:free',
        messages: [
          {
            role: 'user',
            content: `다음 재료들로 만들 수 있는 맛있는 레시피 3개를 추천해주세요.

사용 가능한 재료:
${ingredientList}

각 레시피는 다음 JSON 형식으로 응답해주세요:
{
  "recipes": [
    {
      "id": 1,
      "name": "레시피명",
      "description": "한 줄 설명",
      "difficulty": "초급/중급/고급",
      "cookTime": "조리시간(분)",
      "servings": "인분",
      "usedIngredients": ["당근", "계란"],
      "steps": [
        {
          "step": 1,
          "instruction": "상세 조리 과정"
        }
      ],
      "tips": "요리 팁 및 조언",
      "nutritionInfo": "간단한 영양 정보"
    }
  ],
  "recommendations": "전체 재료 활용도 및 추가 조언"
}`
          }
        ],
        temperature: 0.7,
        max_tokens: 3000,
      })
    }
  );

  if (!response.ok) {
    throw new Error(`API 오류: ${response.status}`);
  }

  const data = await response.json();
  return JSON.parse(data.choices[0].message.content);
};
```

### 3.3 레시피 카드 UI

**위치**: `src/components/RecipeCard.jsx` (신규 생성)

**UI 레이아웃**:
```
┌─────────────────────────────────────┐
│  🍳 레시피 1: 계란 계란 볶음밥      │
├─────────────────────────────────────┤
│                                     │
│ 조리시간: 15분 | 인분: 2인         │
│ 난이도: 초급 ⭐                     │
│                                     │
│ 📝 설명                             │
│ 남은 재료로 쉽게 만드는 맛있는...   │
│                                     │
│ ✓ 사용 재료                         │
│  - 당근 (2개) ✓                    │
│  - 계란 (3개) ✓                    │
│  - 쌀 (2컵)                        │
│                                     │
│ 👨‍🍳 조리 과정                      │
│  1️⃣ 계란을 푼다                    │
│  2️⃣ 밥을 준비한다                  │
│  3️⃣ 팬에 기름을 두른다            │
│  4️⃣ 계란을 계란을 부친다          │
│  5️⃣ 밥을 넣고 볶는다              │
│                                     │
│ 💡 팁: 밥은 뜨거운 상태로...      │
│                                     │
│ 🥗 영양 정보: 약 400 kcal/인분     │
│                                     │
│ [더보기] [저장]  [공유]            │
└─────────────────────────────────────┘
```

### 3.4 레시피 필터 및 정렬

**필터 옵션** (선택사항):
- 조리 난이도: 초급 / 중급 / 고급
- 조리 시간: 15분 이내 / 30분 이내 / 무관
- 식단 타입: 무관 / 채식 / 저탄수화물

**정렬 옵션**:
- 조리 시간 (짧은 순)
- 난이도 (낮은 순)
- 추천 순

### 3.5 레시피 상세 보기

**위치**: `src/components/RecipeDetail.jsx` (신규 생성)

**내용**:
- 전체 재료 목록 (체크박스로 구매 여부 표시)
- 단계별 조리 과정 (사진/영상 없음, 텍스트만)
- 팁 및 조언
- 영양 정보
- 대체 재료 제안

```
┌──────────────────────────────────┐
│ 계란 계란 볶음밥 - 상세 정보      │
├──────────────────────────────────┤
│ ⏱️ 조리시간: 15분                 │
│ 👥 인분: 2인                      │
│ ⭐ 난이도: 초급                   │
│                                  │
│ 📋 필요한 재료                    │
│ ☐ 계란 3개                       │
│ ☑️ 당근 2개 (있음)               │
│ ☐ 쌀 2컵                         │
│ ☐ 간장 2T                        │
│                                  │
│ 👨‍🍳 단계별 조리 방법              │
│ [1/5] 계란을 볼에 넣고 푼다     │
│       → 완료  ⏭️ 다음            │
│                                  │
│ 💡 조리팁                         │
│ - 밥은 미리 식혀야 한다         │
│ - 센 불에서 빠르게 볶는다       │
│                                  │
│ 🥗 영양 정보                      │
│ - 열량: 400 kcal/인분            │
│ - 단백질: 15g                    │
│ - 탄수화물: 45g                  │
│ - 지방: 12g                      │
│                                  │
│ [이전] [저장] [공유] [인쇄]      │
└──────────────────────────────────┘
```

## 4. 환경 설정

### 4.1 .env 파일

추가 필요한 변수:
```env
# 기존 변수
VITE_OPENROUTER_API_KEY=sk-or-v1-...
VITE_OPENROUTER_BASE_URL=https://api.openrouter.ai/api/v1

# Step 2 추가 변수
VITE_RECIPE_GENERATOR_MODEL=deepseek/deepseek-chat-v3.1:free
VITE_RECIPE_MAX_TOKENS=3000
VITE_RECIPE_TEMPERATURE=0.7
```

## 5. 데이터 흐름

```
Step 1 결과 (재료 목록)
        ↓
   [사용자 필터 선택 (선택)]
        ↓
 DeepSeek API 호출
        ↓
   JSON 파싱
        ↓
 레시피 카드 렌더링
        ↓
 사용자가 레시피 선택
        ↓
 상세 정보 표시
        ↓
[저장] 또는 [다시 추천] 또는 [Step 3: 프로필로 이동]
```

## 6. 파일 구조

```
src/
├── components/
│   ├── RecipeList.jsx              # 추천 레시피 목록
│   ├── RecipeCard.jsx              # 레시피 카드
│   ├── RecipeDetail.jsx            # 레시피 상세
│   ├── RecipeFilter.jsx            # 필터 & 정렬 UI
│   └── CookingSteps.jsx            # 단계별 조리 가이드
├── utils/
│   ├── recipeGenerator.js          # 레시피 생성 API
│   └── recipeParser.js             # API 응답 파싱
└── styles/
    └── recipe.css                  # 레시피 관련 스타일
```

## 7. 화면 흐름 (User Flow)

```
1. Step 1 완료 (재료 인식됨)
   ↓
2. 레시피 추천 화면 로드
   ↓
3. 필터 선택 (선택사항)
   ↓
4. "레시피 생성" 클릭
   ↓
5. 로딩 화면 (3-5초)
   ↓
6. 추천 레시피 3개 표시
   ↓
7. 사용자가 레시피 선택 클릭
   ↓
8. 상세 정보 표시
   ↓
9. "저장" 또는 "다시 추천" 선택
   ↓
10. 저장 선택 시 → Step 3 (프로필)으로 이동
    다시 추천 선택 시 → 단계 3으로 돌아가기
```

## 8. 에러 처리

| 시나리오 | 에러 메시지 | 액션 |
|---------|-----------|------|
| 재료 없음 | "인식된 재료가 없습니다" | Step 1로 돌아가기 |
| API 오류 (401) | "API 키가 유효하지 않습니다" | 관리자 연락 |
| API 오류 (429) | "요청 제한 초과. 1분 후 시도" | 자동 재시도 |
| 레시피 생성 실패 | "레시피 생성에 실패했습니다" | 재시도 버튼 |
| JSON 파싱 오류 | "응답 형식 오류" | 개발팀 보고 |

## 9. 성능 및 최적화

### 9.1 성능 메트릭

- API 응답 시간: 3-5초 (예상)
- UI 렌더링: 500ms 이내
- 메모리 사용: 최대 50MB

### 9.2 캐싱 전략

- 같은 재료 조합에 대해 1시간 캐시
- 캐시 키: `recipes_${ingredientHashCode}`

### 9.3 최적화

- 레시피 이미지/영상 미포함 (텍스트만)
- 불필요한 DOM 조작 최소화
- Lazy loading 적용 (상세 보기)

## 10. 테스트 계획

### 10.1 수동 테스트

- [ ] 다양한 재료 조합으로 레시피 생성 테스트
- [ ] 필터링 및 정렬 기능 테스트
- [ ] 모바일 반응형 테스트
- [ ] API 오류 케이스 테스트 (401, 429, timeout)
- [ ] 캐시 동작 확인

### 10.2 품질 메트릭

- 레시피 생성 성공률: 95% 이상
- API 응답 시간: 5초 이내
- 사용자 만족도: 별점 4.0 이상

## 11. 성공 기준

- ✅ DeepSeek API를 통한 레시피 생성 완성
- ✅ JSON 형식으로 결과 파싱 및 렌더링
- ✅ 필터링 및 정렬 기능 완성
- ✅ 모바일 반응형 UI 적용
- ✅ 에러 처리 및 사용자 안내 메시지 완성
- ✅ 1시간 캐싱 구현

## 12. 고려사항

### 12.1 모델 선택 이유

**DeepSeek Chat v3.1 선택 이유**:
- 빠른 응답 속도 (평균 3-5초)
- 창의적이고 다양한 레시피 생성
- 무료 API 제공
- 한국어 지원

### 12.2 추후 개선

- Step 3과 연계하여 사용자 선호도 학습
- 계절별 추천 레시피
- 영양가 계산 추가
- 비용 계산 기능

## 13. 타임라인

- 구현: 2-3일
- 테스트: 1-2일
- 총 소요시간: 4-5일

## 14. 다음 단계

Step 3: 사용자 프로필 및 레시피 저장 기능 구현
