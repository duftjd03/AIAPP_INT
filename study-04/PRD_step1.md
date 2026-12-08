# PRD Step 1: 냉장고 이미지 재료 인식 기능

**버전**: 1.0  
**작성일**: 2026-12-08  
**상태**: 개발 계획

---

## 1. 개요

사용자가 냉장고 사진을 업로드하면, Google Gemma 3 27B 모델을 활용하여 이미지에서 보이는 재료들을 자동으로 인식하고 추출하는 기능입니다.

## 2. 목표 및 필요성

- **목표**: 사용자가 쉽게 냉장고의 현재 재료를 파악하도록 지원
- **필요성**: 수동으로 재료를 입력하는 번거로움 제거 → 사용자 경험 향상

## 3. 기능 명세

### 3.1 이미지 업로드 UI

**위치**: `src/components/ImageUpload.jsx` (신규 생성)

- 드래그 앤 드롭 영역 제공
- 클릭 시 파일 선택 대화창 열기
- 허용 형식: JPG, PNG, WebP
- 최대 파일 크기: 5MB
- 선택된 이미지 미리보기

**UI 요소**:
```
┌─────────────────────────────────┐
│   냉장고 사진 업로드             │
├─────────────────────────────────┤
│                                 │
│  🖼️  이미지를 여기에 드래그    │
│      또는 클릭하여 선택          │
│                                 │
│  [선택하기 버튼]               │
├─────────────────────────────────┤
│ ✓ 파일 선택됨: fridge.jpg       │
│ 미리보기 [이미지]               │
│                                 │
│ [이미지 분석 시작]              │
└─────────────────────────────────┘
```

### 3.2 이미지 분석 프로세스

**모델**: `google/gemma-3-27b-it:free`

**API 호출 구조**:
```javascript
// src/utils/imageAnalyzer.js (신규 생성)
export const analyzeImage = async (imageBase64, onProgress) => {
  const response = await fetch(
    `${import.meta.env.VITE_OPENROUTER_BASE_URL}/chat/completions`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${import.meta.env.VITE_OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemma-3-27b-it:free',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `이 냉장고 사진에서 보이는 모든 재료를 인식해주세요. 
                
다음 형식으로 JSON 응답해주세요:
{
  "ingredients": [
    {
      "name": "재료명 (한글/영문)",
      "category": "채소/육류/유제품/곡류/기타",
      "quantity": "대략적 양 (예: 2개, 500g)",
      "freshness": "신선/양호/주의" 
    }
  ],
  "total_count": 인식된 재료 수,
  "confidence": "분석 신뢰도 (0-100%)",
  "notes": "추가 메모"
}`,
              },
              {
                type: 'image',
                image: imageBase64,
              }
            ]
          }
        ],
        temperature: 0.3,
        max_tokens: 2048,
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

### 3.3 인식 결과 표시

**위치**: `src/components/IngredientsList.jsx` (신규 생성)

**출력 구조**:
```
┌────────────────────────────────────┐
│  🥒 인식된 재료 (총 12개)          │
├────────────────────────────────────┤
│ 📋 채소 (5개)                      │
│  ✓ 당근 - 2개                     │
│  ✓ 양파 - 1개                     │
│  ✓ 브로콜리 - 1봉                 │
│  ✓ 감자 - 500g                    │
│  ✓ 마늘 - 한 쪽                   │
│                                    │
│ 🥩 육류 (2개)                      │
│  ✓ 닭 가슴살 - 400g                │
│  ✓ 계란 - 6개                     │
│                                    │
│ 🧈 유제품 (3개)                    │
│  ✓ 우유 - 1L                      │
│  ✓ 치즈 - 200g                    │
│  ✓ 요거트 - 1개                   │
│                                    │
│ 🌾 곡류 (2개)                      │
│  ✓ 쌀 - 2kg                       │
│  ✓ 밀가루 - 500g                  │
│                                    │
│ 신뢰도: 85%                        │
│                                    │
│ [다음: 레시피 추천]  [재촬영]     │
└────────────────────────────────────┘
```

**상태 표시**:
- ✓ 신선 (Green)
- ⚠️ 양호 (Yellow)
- ❌ 주의 (Red)

### 3.4 에러 처리

| 시나리오 | 에러 메시지 | 액션 |
|---------|-----------|------|
| 파일 미선택 | "이미지를 선택해주세요" | - |
| 파일 크기 초과 | "5MB 이하의 파일을 선택해주세요" | - |
| 형식 오류 | "JPG, PNG, WebP 형식만 지원합니다" | - |
| API 오류 (401) | "API 키가 유효하지 않습니다" | 관리자 연락 |
| API 오류 (429) | "요청 제한 초과. 30초 후 시도" | 자동 재시도 |
| 분석 실패 | "이미지 분석에 실패했습니다" | 재촬영 권유 |

### 3.5 로딩 상태

**UI 흐름**:
1. 파일 선택 → 미리보기
2. "분석 시작" 클릭 → 로딩 애니메이션
3. API 응답 → 결과 표시

**로딩 표시**:
```
🔄 이미지를 분석 중입니다... (약 3-5초)
```

## 4. 기술 구현

### 4.1 환경 설정

`.env` 파일에 필요한 변수:
```env
VITE_OPENROUTER_API_KEY=sk-or-v1-...
VITE_OPENROUTER_BASE_URL=https://api.openrouter.ai/api/v1
VITE_IMAGE_ANALYZER_MODEL=google/gemma-3-27b-it:free
VITE_MAX_IMAGE_SIZE=5242880  # 5MB in bytes
```

### 4.2 파일 구조

```
src/
├── components/
│   ├── ImageUpload.jsx         # 이미지 업로드 컴포넌트
│   ├── IngredientsList.jsx     # 인식된 재료 목록
│   └── AnalysisProgress.jsx    # 로딩 상태 표시
├── utils/
│   ├── imageAnalyzer.js        # 이미지 분석 API 클라이언트
│   └── imageValidator.js       # 이미지 유효성 검증
└── styles/
    └── imageUpload.css         # 이미지 업로드 스타일 (반응형)
```

### 4.3 의존성

추가 라이브러리 불필요 (기존 Vite + React 사용)

## 5. 화면 흐름 (User Flow)

```
1. 메인 화면
   ↓
2. "냉장고 사진 분석" 클릭
   ↓
3. 이미지 선택/촬영
   ↓
4. 미리보기 확인
   ↓
5. "분석 시작" 클릭
   ↓
6. 로딩 (3-5초)
   ↓
7. 인식된 재료 목록 표시
   ↓
8. "다음: 레시피 추천" 클릭 → Step 2로 이동
   또는 "재촬영" 클릭 → 단계 3으로 돌아가기
```

## 6. 성능 및 보안

### 6.1 성능

- 이미지 최대 크기: 5MB
- API 응답 시간: 3-5초 (예상)
- 결과 캐싱: 같은 이미지에 대해 1시간 캐시

### 6.2 보안

- API 키: `.env`에서만 로드 (소스코드에 노출 금지)
- 이미지 전송: HTTPS만 사용
- 입력 검증: 파일 타입 & 크기 확인
- 민감 정보: 에러 메시지에 API 상세정보 미노출

## 7. 테스트 계획

### 7.1 수동 테스트

- [ ] 다양한 크기의 냉장고 사진 업로드 테스트
- [ ] 모바일 디바이스 카메라 직접 촬영 테스트
- [ ] 에러 케이스 (파일 형식 오류, 크기 초과) 테스트
- [ ] API 키 미설정 시 에러 메시지 확인

### 7.2 품질 메트릭

- 인식 정확도: 90% 이상
- API 응답 시간: 5초 이내
- 사용자 만족도: 별점 4.0 이상

## 8. 성공 기준

- ✅ 이미지 업로드 & 미리보기 기능 완성
- ✅ Gemma 3 27B 모델을 통한 재료 인식 완성
- ✅ JSON 형식으로 결과 파싱 및 표시
- ✅ 모바일 반응형 UI 적용
- ✅ 에러 처리 및 사용자 안내 메시지 완성

## 9. 타임라인

- 구현: 2-3일
- 테스트: 1일
- 총 소요시간: 3-4일

## 10. 다음 단계

Step 2: 인식된 재료를 기반으로 레시피 추천 기능 구현
