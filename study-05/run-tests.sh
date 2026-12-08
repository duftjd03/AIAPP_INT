#!/bin/bash

echo ""
echo "========================================"
echo "  쇼핑 리스트 앱 - Playwright 테스트"
echo "========================================"
echo ""

# Node.js 설치 확인
if ! command -v node &> /dev/null; then
    echo "❌ Node.js가 설치되지 않았습니다."
    echo "다음 URL에서 설치해주세요: https://nodejs.org"
    exit 1
fi

# 패키지 설치 확인
if [ ! -d "node_modules" ]; then
    echo "📦 의존성 설치 중..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ npm install 실패"
        exit 1
    fi
fi

# Playwright 브라우저 설치 확인
if [ ! -d "node_modules/@playwright/test/lib" ]; then
    echo "🌐 Playwright 브라우저 설치 중..."
    npx playwright install
    if [ $? -ne 0 ]; then
        echo "❌ Playwright 설치 실패"
        exit 1
    fi
fi

echo ""
echo "✅ 준비 완료!"
echo ""
echo "테스트 실행 옵션:"
echo ""
echo "1. 기본 테스트 (모든 브라우저) - npm test"
echo "2. UI 모드 (시각적 디버깅) - npm run test:ui"
echo "3. 헤드드 모드 (브라우저 표시) - npm run test:headed"
echo "4. 디버그 모드 (한 줄씩 실행) - npm run test:debug"
echo ""
echo -n "기본 테스트를 실행하시겠습니까? (Y/n): "
read -r choice

if [[ "$choice" == "n" || "$choice" == "N" ]]; then
    echo "테스트 실행을 취소했습니다."
    exit 0
fi

echo ""
echo "🔍 로컬 서버 확인 중..."

# 포트 8000이 이미 사용 중인지 확인
if ! lsof -Pi :8000 -sTCP:LISTEN -t >/dev/null ; then
    echo "⚠️  경고: 로컬 서버가 실행되지 않았습니다!"
    echo ""
    echo "다른 터미널에서 다음 명령어를 실행하세요:"
    echo "  python -m http.server 8000"
    echo ""
    echo -n "준비되면 엔터를 누르세요..."
    read
else
    echo "✅ 로컬 서버가 이미 실행 중입니다."
fi

echo ""
echo "🚀 테스트 시작..."
echo ""

npm test

# 테스트 완료 후 리포트 보기 옵션
if [ $? -eq 0 ]; then
    echo ""
    echo "========================================"
    echo "테스트 완료!"
    echo "========================================"
    echo ""
    echo -n "상세 HTML 리포트를 보시겠습니까? (Y/n): "
    read -r showreport

    if [[ "$showreport" != "n" && "$showreport" != "N" ]]; then
        npx playwright show-report
    fi
fi
