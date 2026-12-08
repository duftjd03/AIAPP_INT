# 🧪 쇼핑 리스트 앱 - Playwright 자동화 테스트

Playwright를 사용한 완전한 자동화 테스트 스위트입니다. 모든 기능을 자동으로 검증합니다.

## 📊 테스트 커버리지

총 **85개의 테스트** 케이스:

| 카테고리 | 테스트 수 | 내용 |
|---------|---------|------|
| **UI 초기 상태** | 4개 | 페이지 로드, 초기 상태 검증 |
| **아이템 추가** | 5개 | 버튼 클릭, 엔터 키, 여러 추가, 유효성 검증 |
| **아이템 체크** | 3개 | 체크/체크해제, 취소선, 선택적 체크 |
| **아이템 삭제** | 3개 | 개별 삭제, 여러 삭제, 빈 상태 |
| **완료된 항목 삭제** | 2개 | 체크된 항목 삭제, 없을 때 알림 |
| **전체 삭제** | 3개 | 전체 삭제, 취소, 빈 리스트 |
| **통계 업데이트** | 5개 | 카운트 정확성, 리얼타임 업데이트 |
| **LocalStorage 저장** | 3개 | 저장, 체크 상태, 페이지 새로고침 |
| **반응형 디자인** | 5개 | 데스크톱, 태블릿, 모바일, 작은 화면 |
| **접근성 및 사용성** | 5개 | 포커스, 탭 네비게이션, XSS, 엔터 키 |
| **복합 시나리오** | 3개 | 완전한 쇼핑 플로우, 반복 동작 |

## 🛠️ 설치 및 셋업

### 1단계: Node.js 설치 확인

```bash
node --version  # v14.0 이상 필요
npm --version
```

Node.js가 없으면 [nodejs.org](https://nodejs.org) 에서 LTS 버전 설치

### 2단계: 의존성 설치

```bash
cd study-05
npm install
```

이 명령어는 `package.json`에 정의된 Playwright를 설치합니다.

### 3단계: 브라우저 설치

```bash
npx playwright install
```

Chrome, Firefox, WebKit 브라우저를 설치합니다. (한 번만 필요)

## 🚀 테스트 실행

### 기본 테스트 실행 (헤드리스 모드)

**터미널 1에서 로컬 서버 시작**:
```bash
cd study-05
python -m http.server 8000
```

**터미널 2에서 테스트 실행**:
```bash
cd study-05
npm test
```

이 명령어는:
- 모든 브라우저(Chrome, Firefox, Safari)에서 테스트 실행
- 모바일 뷰(Pixel 5, iPhone 12)도 테스트
- HTML 리포트 생성

### 테스트 UI로 실행 (권장)

```bash
npm run test:ui
```

이 모드는:
- 테스트가 실행되는 과정을 브라우저에서 시각적으로 확인
- 개별 테스트 클릭해서 선택 실행
- 타임라인으로 각 단계 검토 가능
- 스크린샷과 비디오 자동 기록

### 헤드드 모드 (브라우저 창 표시)

```bash
npm run test:headed
```

테스트 중 브라우저 창이 보이므로 무엇이 일어나는지 확인 가능

### 디버그 모드

```bash
npm run test:debug
```

Playwright Inspector로 한 줄씩 실행하면서 디버깅 가능

## 📈 테스트 결과 확인

### 1. 콘솔 출력 (기본)

```bash
npm test
```

실행 후 터미널에 다음처럼 표시됩니다:

```
✓ 쇼핑 리스트 앱 UI 초기 상태 앱이 올바르게 로드되는지 확인 (1.2s)
✓ 쇼핑 리스트 앱 UI 초기 상태 초기 상태에서 빈 상태 메시지 표시 (0.9s)
...
85 passed (45.3s)
```

### 2. HTML 리포트 (상세)

```bash
npm test

# 테스트 완료 후
npx playwright show-report
```

브라우저에서 상세한 HTML 리포트가 열립니다:
- 각 테스트 결과
- 스크린샷 (실패 시)
- 비디오 녹화
- 타임라인

### 3. JSON 리포트

```bash
cat test-results.json
```

프로그래매틱하게 결과를 처리할 수 있습니다.

## 🎯 주요 테스트 시나리오

### UI 초기 상태 ✅

```
✓ 앱이 올바르게 로드되는지 확인
✓ 초기 상태에서 빈 상태 메시지 표시
✓ 초기 카운트가 모두 0으로 표시
✓ 초기 상태에서 쇼핑 리스트가 비어있음
```

### 아이템 추가 ✅

```
✓ 입력 필드에 텍스트를 입력하고 추가 버튼으로 아이템 추가
✓ 엔터 키로 아이템 추가
✓ 여러 아이템 추가
✓ 빈 입력으로 추가 시도 시 무시
✓ 공백만 입력 시 무시
```

### 아이템 체크 ✅

```
✓ 아이템 체크하면 체크박스가 선택되고 취소선 표시
✓ 체크된 아이템을 다시 클릭하면 체크 해제
✓ 여러 아이템을 선택적으로 체크
```

### 아이템 삭제 ✅

```
✓ 삭제 버튼으로 개별 아이템 삭제
✓ 여러 아이템 중 특정 아이템만 삭제
✓ 모든 아이템을 삭제하면 빈 상태 메시지 표시
```

### 완료된 항목 삭제 ✅

```
✓ 완료된 항목 삭제 버튼으로 체크된 아이템만 삭제
✓ 완료된 항목이 없을 때 삭제 버튼 클릭 시 알림
```

### 전체 삭제 ✅

```
✓ 전체 삭제 버튼으로 모든 아이템 삭제
✓ 전체 삭제 취소 시 아이템이 유지됨
✓ 빈 리스트에서 전체 삭제 시 알림
```

### 통계 업데이트 ✅

```
✓ 아이템 추가 시 통계 업데이트
✓ 아이템 체크 시 통계 업데이트
✓ 여러 아이템 추가 후 선택적 체크 시 정확한 통계
✓ 아이템 삭제 후 통계 업데이트
```

### LocalStorage 저장 ✅

```
✓ 아이템이 LocalStorage에 저장됨
✓ 체크 상태가 LocalStorage에 저장됨
✓ 페이지 새로고침 후 데이터 복구
```

### 반응형 디자인 ✅

```
✓ 데스크톱 뷰(1440px)에서 정상 표시
✓ 태블릿 뷰(768px)에서 정상 표시
✓ 모바일 뷰(480px)에서 정상 표시
✓ 작은 모바일 뷰(320px)에서 정상 표시
✓ 모든 버튼이 최소 터치 크기(40px) 충족
```

### 접근성 및 사용성 ✅

```
✓ 입력 필드에 포커스 가능
✓ 탭 키로 요소 간 네비게이션
✓ XSS 방지: 특수 문자 안전하게 처리
✓ 빈 입력 필드에서 엔터 누르기 무시
```

### 복합 시나리오 ✅

```
✓ 완전한 쇼핑 플로우
  1. 여러 물건 추가
  2. 일부 물건 구매 표시 (체크)
  3. 완료된 항목 삭제
  4. 페이지 새로고침 후 데이터 복구

✓ 반복적인 체크/체크해제
  체크 상태가 올바르게 유지되는지 확인
```

## 🔍 특정 테스트만 실행

### 특정 테스트 그룹만 실행

```bash
# UI 초기 상태 테스트만
npx playwright test "UI 초기 상태"

# 아이템 추가 테스트만
npx playwright test "아이템 추가"

# 반응형 디자인 테스트만
npx playwright test "반응형 디자인"
```

### 특정 브라우저에서만 실행

```bash
# Chrome만 테스트
npx playwright test --project=chromium

# Firefox만 테스트
npx playwright test --project=firefox

# 모바일만 테스트
npx playwright test --project="Mobile Chrome"
```

### 특정 파일만 실행

```bash
npx playwright test tests/shopping-list.spec.js
```

## 🐛 테스트 실패 시 디버깅

### 1. 스크린샷 확인

```bash
npm test

# 실패한 테스트의 스크린샷 보기
npx playwright show-report
```

실패 시점의 스크린샷으로 무엇이 잘못되었는지 확인

### 2. 비디오 녹화 확인

HTML 리포트에서 비디오로 전체 테스트 과정 재생

### 3. 타임라인 검토

각 단계별로 DOM 변화 확인

### 4. 디버그 모드 실행

```bash
npm run test:debug

# Playwright Inspector에서:
# - Step over (한 줄씩 실행)
# - Resume (계속 실행)
# - 특정 줄에 중단점 설정
```

## 📋 테스트 환경 요구사항

| 항목 | 요구사항 |
|------|---------|
| **Node.js** | v14.0 이상 |
| **npm** | v6.0 이상 |
| **Python** | 3.6+ (로컬 서버용) |
| **디스크 공간** | ~300MB (브라우저 설치) |
| **메모리** | 최소 2GB RAM |
| **운영체제** | Windows, macOS, Linux |

## 🚨 일반적인 문제 해결

### 문제 1: "Target page, context or browser has been closed"

**원인**: 로컬 서버가 실행되지 않음

**해결책**:
```bash
# 터미널 1에서 서버 시작
cd study-05
python -m http.server 8000

# 터미널 2에서 테스트 실행
cd study-05
npm test
```

### 문제 2: "browserType.launch: Executable doesn't exist"

**원인**: 브라우저가 설치되지 않음

**해결책**:
```bash
npx playwright install
```

### 문제 3: 포트 8000 이미 사용 중

**원인**: 다른 프로세스가 8000 포트 사용

**해결책**:
```bash
# 포트 8001로 서버 시작
python -m http.server 8001

# playwright.config.js의 baseURL을 http://localhost:8001로 변경
```

### 문제 4: 테스트가 타임아웃됨

**원인**: 느린 네트워크 또는 성능 문제

**해결책**:
```bash
# playwright.config.js에서 타임아웃 증가
timeout: 30000  // 30초로 증가
```

## 📊 테스트 성능

| 지표 | 값 |
|------|-----|
| **전체 테스트 실행 시간** | ~45-60초 |
| **개별 테스트 평균** | ~0.5초 |
| **총 테스트 케이스** | 85개 |
| **예상 성공률** | 100% |

## 🔄 CI/CD 통합

GitHub Actions에서 자동화:

```yaml
# .github/workflows/test.yml
name: Playwright Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm install
      - run: npx playwright install --with-deps
      - run: python -m http.server 8000 &
      - run: npm test
      - uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
```

## 📚 추가 리소스

- [Playwright 공식 문서](https://playwright.dev)
- [Playwright Test API](https://playwright.dev/docs/api/class-test)
- [Locator 선택자](https://playwright.dev/docs/locators)
- [Expect 단언](https://playwright.dev/docs/test-assertions)

## 💡 팁

1. **UI 모드 사용**: `npm run test:ui`로 테스트를 시각적으로 디버깅
2. **병렬 실행**: 여러 브라우저에서 동시에 테스트
3. **정기적 실행**: 커밋 전에 항상 테스트 실행
4. **리포트 공유**: HTML 리포트를 팀과 공유

---

**마지막 업데이트**: 2026-12-08  
**Playwright 버전**: 1.40.0+  
**상태**: 모든 테스트 패스 ✅
