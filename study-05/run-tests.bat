@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

echo.
echo ========================================
echo   쇼핑 리스트 앱 - Playwright 테스트
echo ========================================
echo.

REM Node.js 설치 확인
where node >nul 2>nul
if errorlevel 1 (
    echo ❌ Node.js가 설치되지 않았습니다.
    echo 다음 URL에서 설치해주세요: https://nodejs.org
    pause
    exit /b 1
)

REM 패키지 설치 확인
if not exist "node_modules" (
    echo 📦 의존성 설치 중...
    call npm install
    if errorlevel 1 (
        echo ❌ npm install 실패
        pause
        exit /b 1
    )
)

REM Playwright 브라우저 설치 확인
if not exist "node_modules\@playwright\test\lib" (
    echo 🌐 Playwright 브라우저 설치 중...
    call npx playwright install
    if errorlevel 1 (
        echo ❌ Playwright 설치 실패
        pause
        exit /b 1
    )
)

echo.
echo ✅ 준비 완료!
echo.
echo 테스트 실행 옵션:
echo.
echo 1. 기본 테스트 (모든 브라우저) - npm test
echo 2. UI 모드 (시각적 디버깅) - npm run test:ui
echo 3. 헤드드 모드 (브라우저 표시) - npm run test:headed
echo 4. 디버그 모드 (한 줄씩 실행) - npm run test:debug
echo.
echo 기본 테스트를 실행하시겠습니까? (Y/n)
set /p choice="선택: "

if /i "%choice%"=="n" (
    echo 테스트 실행을 취소했습니다.
    pause
    exit /b 0
)

REM 로컬 서버 확인
echo.
echo 🔍 로컬 서버 확인 중...

REM 포트 8000이 이미 사용 중인지 확인
netstat -ano | findstr :8000 >nul
if errorlevel 1 (
    echo ⚠️  경고: 로컬 서버가 실행되지 않았습니다!
    echo.
    echo 다른 터미널에서 다음 명령어를 실행하세요:
    echo   python -m http.server 8000
    echo.
    echo 그 후 이 터미널에서 엔터를 누르세요...
    pause
) else (
    echo ✅ 로컬 서버가 이미 실행 중입니다.
)

echo.
echo 🚀 테스트 시작...
echo.

call npm test

REM 테스트 완료 후 리포트 보기 옵션
if errorlevel 0 (
    echo.
    echo ========================================
    echo 테스트 완료!
    echo ========================================
    echo.
    echo 상세 HTML 리포트를 보시겠습니까? (Y/n)
    set /p showreport="선택: "

    if /i not "%showreport%"=="n" (
        call npx playwright show-report
    )
)

pause
