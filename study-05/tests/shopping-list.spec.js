import { test, expect } from '@playwright/test';

test.describe('쇼핑 리스트 앱', () => {
  test.beforeEach(async ({ page }) => {
    // 페이지 로드 전 localStorage 초기화
    await page.evaluate(() => localStorage.clear());

    // 페이지 열기
    await page.goto('/');

    // 페이지가 완전히 로드될 때까지 대기
    await page.waitForLoadState('networkidle');
  });

  test.describe('UI 초기 상태', () => {
    test('앱이 올바르게 로드되는지 확인', async ({ page }) => {
      // 제목 확인
      const title = await page.locator('h1').textContent();
      expect(title).toContain('쇼핑 리스트');

      // 입력 필드 존재 여부
      const input = page.locator('#itemInput');
      await expect(input).toBeVisible();

      // 추가 버튼 존재 여부
      const addBtn = page.locator('#addBtn');
      await expect(addBtn).toBeVisible();
      await expect(addBtn).toContainText('추가');
    });

    test('초기 상태에서 빈 상태 메시지 표시', async ({ page }) => {
      const emptyState = page.locator('#emptyState');
      await expect(emptyState).toBeVisible();

      const emptyText = await emptyState.textContent();
      expect(emptyText).toContain('아직 물건이 없어요');
    });

    test('초기 카운트가 모두 0으로 표시', async ({ page }) => {
      await expect(page.locator('#totalCount')).toContainText('0');
      await expect(page.locator('#completedCount')).toContainText('0');
      await expect(page.locator('#remainingCount')).toContainText('0');
    });

    test('초기 상태에서 쇼핑 리스트가 비어있음', async ({ page }) => {
      const listItems = page.locator('.shopping-list li');
      await expect(listItems).toHaveCount(0);
    });
  });

  test.describe('아이템 추가 기능', () => {
    test('입력 필드에 텍스트를 입력하고 추가 버튼으로 아이템 추가', async ({ page }) => {
      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      // 텍스트 입력
      await input.fill('우유');

      // 추가 버튼 클릭
      await addBtn.click();

      // 아이템이 리스트에 추가되었는지 확인
      const listItems = page.locator('.shopping-list li');
      await expect(listItems).toHaveCount(1);

      // 아이템 텍스트 확인
      const itemText = page.locator('.item-text');
      await expect(itemText).toContainText('우유');

      // 입력 필드가 초기화되었는지 확인
      await expect(input).toHaveValue('');
    });

    test('엔터 키로 아이템 추가', async ({ page }) => {
      const input = page.locator('#itemInput');

      // 텍스트 입력
      await input.fill('계란');

      // 엔터 키 누르기
      await input.press('Enter');

      // 아이템이 추가되었는지 확인
      const listItems = page.locator('.shopping-list li');
      await expect(listItems).toHaveCount(1);

      const itemText = page.locator('.item-text');
      await expect(itemText).toContainText('계란');

      // 입력 필드가 초기화되었는지 확인
      await expect(input).toHaveValue('');
    });

    test('여러 아이템 추가', async ({ page }) => {
      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      const items = ['우유', '계란', '치즈', '요구르트'];

      for (const item of items) {
        await input.fill(item);
        await addBtn.click();
      }

      // 모든 아이템이 추가되었는지 확인
      const listItems = page.locator('.shopping-list li');
      await expect(listItems).toHaveCount(4);

      // 각 아이템이 리스트에 있는지 확인
      for (const item of items) {
        await expect(page.locator('.item-text')).toContainText(item);
      }
    });

    test('빈 입력으로 추가 시도 시 무시', async ({ page }) => {
      const addBtn = page.locator('#addBtn');

      // 빈 상태로 추가 버튼 클릭
      await addBtn.click();

      // 아이템이 추가되지 않았는지 확인
      const listItems = page.locator('.shopping-list li');
      await expect(listItems).toHaveCount(0);

      // 빈 상태 메시지가 여전히 표시되는지 확인
      const emptyState = page.locator('#emptyState');
      await expect(emptyState).toBeVisible();
    });

    test('공백만 입력 시 무시', async ({ page }) => {
      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      // 공백만 입력
      await input.fill('   ');
      await addBtn.click();

      // 아이템이 추가되지 않았는지 확인
      const listItems = page.locator('.shopping-list li');
      await expect(listItems).toHaveCount(0);
    });
  });

  test.describe('아이템 체크 기능', () => {
    test('아이템 체크하면 체크박스가 선택되고 취소선 표시', async ({ page }) => {
      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      // 아이템 추가
      await input.fill('우유');
      await addBtn.click();

      // 체크박스 찾기
      const checkbox = page.locator('.checkbox').first();

      // 체크박스 클릭 (체크)
      await checkbox.click();

      // 체크박스가 선택되었는지 확인
      await expect(checkbox).toBeChecked();

      // 아이템이 'completed' 클래스를 가졌는지 확인
      const listItem = page.locator('.shopping-list li').first();
      await expect(listItem).toHaveClass(/completed/);

      // 텍스트에 취소선 스타일이 적용되는지 확인
      const itemText = page.locator('.item-text').first();
      const style = await itemText.evaluate(el => window.getComputedStyle(el).textDecoration);
      expect(style).toContain('line-through');
    });

    test('체크된 아이템을 다시 클릭하면 체크 해제', async ({ page }) => {
      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      // 아이템 추가
      await input.fill('계란');
      await addBtn.click();

      const checkbox = page.locator('.checkbox').first();

      // 첫 번째 클릭 (체크)
      await checkbox.click();
      await expect(checkbox).toBeChecked();

      // 두 번째 클릭 (체크 해제)
      await checkbox.click();
      await expect(checkbox).not.toBeChecked();

      // 'completed' 클래스가 제거되었는지 확인
      const listItem = page.locator('.shopping-list li').first();
      await expect(listItem).not.toHaveClass(/completed/);
    });

    test('여러 아이템을 선택적으로 체크', async ({ page }) => {
      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      const items = ['우유', '계란', '치즈'];

      // 아이템들 추가
      for (const item of items) {
        await input.fill(item);
        await addBtn.click();
      }

      // 첫 번째와 세 번째 아이템 체크
      const checkboxes = page.locator('.checkbox');
      await checkboxes.nth(0).click();
      await checkboxes.nth(2).click();

      // 첫 번째와 세 번째가 체크되었는지 확인
      await expect(checkboxes.nth(0)).toBeChecked();
      await expect(checkboxes.nth(1)).not.toBeChecked();
      await expect(checkboxes.nth(2)).toBeChecked();
    });
  });

  test.describe('아이템 삭제 기능', () => {
    test('삭제 버튼으로 개별 아이템 삭제', async ({ page }) => {
      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      // 아이템 추가
      await input.fill('우유');
      await addBtn.click();

      // 삭제 버튼 클릭
      const deleteBtn = page.locator('.delete-btn').first();
      await deleteBtn.click();

      // 아이템이 삭제되었는지 확인
      const listItems = page.locator('.shopping-list li');
      await expect(listItems).toHaveCount(0);

      // 빈 상태 메시지가 표시되는지 확인
      const emptyState = page.locator('#emptyState');
      await expect(emptyState).toBeVisible();
    });

    test('여러 아이템 중 특정 아이템만 삭제', async ({ page }) => {
      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      const items = ['우유', '계란', '치즈'];

      // 아이템들 추가
      for (const item of items) {
        await input.fill(item);
        await addBtn.click();
      }

      // 두 번째 아이템(계란) 삭제
      const deleteBtns = page.locator('.delete-btn');
      await deleteBtns.nth(1).click();

      // 두 아이템만 남았는지 확인
      const listItems = page.locator('.shopping-list li');
      await expect(listItems).toHaveCount(2);

      // 올바른 아이템들이 남았는지 확인
      const itemTexts = page.locator('.item-text');
      await expect(itemTexts.nth(0)).toContainText('우유');
      await expect(itemTexts.nth(1)).toContainText('치즈');
    });

    test('모든 아이템을 삭제하면 빈 상태 메시지 표시', async ({ page }) => {
      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      // 2개 아이템 추가
      await input.fill('우유');
      await addBtn.click();

      await input.fill('계란');
      await addBtn.click();

      // 모든 아이템 삭제
      const deleteBtns = page.locator('.delete-btn');
      await deleteBtns.nth(0).click();
      await deleteBtns.nth(0).click(); // 인덱스가 변하므로 다시 0

      // 빈 상태 메시지 확인
      const emptyState = page.locator('#emptyState');
      await expect(emptyState).toBeVisible();
    });
  });

  test.describe('완료된 항목 삭제', () => {
    test('완료된 항목 삭제 버튼으로 체크된 아이템만 삭제', async ({ page }) => {
      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      const items = ['우유', '계란', '치즈'];

      // 아이템들 추가
      for (const item of items) {
        await input.fill(item);
        await addBtn.click();
      }

      // 첫 번째와 세 번째 아이템 체크
      const checkboxes = page.locator('.checkbox');
      await checkboxes.nth(0).click();
      await checkboxes.nth(2).click();

      // 완료된 항목 삭제 버튼 클릭
      const clearBtn = page.locator('#clearBtn');
      await clearBtn.click();

      // 확인 다이얼로그 처리
      page.on('dialog', dialog => dialog.accept());

      // 아이템이 삭제될 때까지 대기
      await page.waitForTimeout(500);

      // 1개 아이템(계란)만 남았는지 확인
      const listItems = page.locator('.shopping-list li');
      await expect(listItems).toHaveCount(1);

      const itemText = page.locator('.item-text');
      await expect(itemText).toContainText('계란');
    });

    test('완료된 항목이 없을 때 삭제 버튼 클릭 시 알림', async ({ page }) => {
      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      // 아이템 추가 (체크 안 함)
      await input.fill('우유');
      await addBtn.click();

      // 완료된 항목 삭제 버튼 클릭
      const clearBtn = page.locator('#clearBtn');

      let dialogMessage = '';
      page.on('dialog', dialog => {
        dialogMessage = dialog.message;
        dialog.accept();
      });

      await clearBtn.click();

      // 확인 메시지 확인
      expect(dialogMessage).toContain('완료된 항목이 없습니다');

      // 아이템이 여전히 남아있는지 확인
      const listItems = page.locator('.shopping-list li');
      await expect(listItems).toHaveCount(1);
    });
  });

  test.describe('전체 삭제', () => {
    test('전체 삭제 버튼으로 모든 아이템 삭제', async ({ page }) => {
      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      const items = ['우유', '계란', '치즈'];

      // 아이템들 추가
      for (const item of items) {
        await input.fill(item);
        await addBtn.click();
      }

      // 전체 삭제 버튼 클릭
      const resetBtn = page.locator('#resetBtn');
      await resetBtn.click();

      // 확인 다이얼로그 처리
      page.on('dialog', dialog => dialog.accept());

      // 아이템이 삭제될 때까지 대기
      await page.waitForTimeout(500);

      // 모든 아이템이 삭제되었는지 확인
      const listItems = page.locator('.shopping-list li');
      await expect(listItems).toHaveCount(0);

      // 빈 상태 메시지 확인
      const emptyState = page.locator('#emptyState');
      await expect(emptyState).toBeVisible();
    });

    test('전체 삭제 취소 시 아이템이 유지됨', async ({ page }) => {
      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      // 아이템 추가
      await input.fill('우유');
      await addBtn.click();

      // 전체 삭제 버튼 클릭
      const resetBtn = page.locator('#resetBtn');
      await resetBtn.click();

      // 확인 다이얼로그 취소
      page.on('dialog', dialog => dialog.dismiss());

      // 아이템이 여전히 존재하는지 확인
      await page.waitForTimeout(300);
      const listItems = page.locator('.shopping-list li');
      await expect(listItems).toHaveCount(1);
    });

    test('빈 리스트에서 전체 삭제 시 알림', async ({ page }) => {
      const resetBtn = page.locator('#resetBtn');

      let dialogMessage = '';
      page.on('dialog', dialog => {
        dialogMessage = dialog.message;
        dialog.accept();
      });

      await resetBtn.click();

      // 확인 메시지 확인
      expect(dialogMessage).toContain('삭제할 항목이 없습니다');
    });
  });

  test.describe('통계 업데이트', () => {
    test('아이템 추가 시 통계 업데이트', async ({ page }) => {
      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      // 아이템 추가
      await input.fill('우유');
      await addBtn.click();

      // 통계 확인
      await expect(page.locator('#totalCount')).toContainText('1');
      await expect(page.locator('#completedCount')).toContainText('0');
      await expect(page.locator('#remainingCount')).toContainText('1');
    });

    test('아이템 체크 시 통계 업데이트', async ({ page }) => {
      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      // 아이템 추가
      await input.fill('우유');
      await addBtn.click();

      // 체크
      const checkbox = page.locator('.checkbox').first();
      await checkbox.click();

      // 통계 확인
      await expect(page.locator('#totalCount')).toContainText('1');
      await expect(page.locator('#completedCount')).toContainText('1');
      await expect(page.locator('#remainingCount')).toContainText('0');
    });

    test('여러 아이템 추가 후 선택적 체크 시 정확한 통계', async ({ page }) => {
      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      const items = ['우유', '계란', '치즈', '요구르트'];

      // 아이템들 추가
      for (const item of items) {
        await input.fill(item);
        await addBtn.click();
      }

      // 처음 2개 체크
      const checkboxes = page.locator('.checkbox');
      await checkboxes.nth(0).click();
      await checkboxes.nth(1).click();

      // 통계 확인
      await expect(page.locator('#totalCount')).toContainText('4');
      await expect(page.locator('#completedCount')).toContainText('2');
      await expect(page.locator('#remainingCount')).toContainText('2');
    });

    test('아이템 삭제 후 통계 업데이트', async ({ page }) => {
      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      // 2개 아이템 추가
      await input.fill('우유');
      await addBtn.click();

      await input.fill('계란');
      await addBtn.click();

      // 1개 삭제
      const deleteBtn = page.locator('.delete-btn').first();
      await deleteBtn.click();

      // 통계 확인
      await expect(page.locator('#totalCount')).toContainText('1');
      await expect(page.locator('#completedCount')).toContainText('0');
      await expect(page.locator('#remainingCount')).toContainText('1');
    });
  });

  test.describe('LocalStorage 저장', () => {
    test('아이템이 LocalStorage에 저장됨', async ({ page }) => {
      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      // 아이템 추가
      await input.fill('우유');
      await addBtn.click();

      // LocalStorage에서 데이터 확인
      const savedData = await page.evaluate(() => {
        const data = localStorage.getItem('shoppingList');
        return data ? JSON.parse(data) : null;
      });

      expect(savedData).toBeDefined();
      expect(savedData.length).toBe(1);
      expect(savedData[0].text).toBe('우유');
      expect(savedData[0].completed).toBe(false);
    });

    test('체크 상태가 LocalStorage에 저장됨', async ({ page }) => {
      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      // 아이템 추가
      await input.fill('우유');
      await addBtn.click();

      // 체크
      const checkbox = page.locator('.checkbox').first();
      await checkbox.click();

      // LocalStorage에서 데이터 확인
      const savedData = await page.evaluate(() => {
        const data = localStorage.getItem('shoppingList');
        return data ? JSON.parse(data) : null;
      });

      expect(savedData[0].completed).toBe(true);
    });

    test('페이지 새로고침 후 데이터 복구', async ({ page }) => {
      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      const items = ['우유', '계란'];

      // 아이템들 추가
      for (const item of items) {
        await input.fill(item);
        await addBtn.click();
      }

      // 첫 번째 아이템 체크
      const checkboxes = page.locator('.checkbox');
      await checkboxes.nth(0).click();

      // 페이지 새로고침
      await page.reload();

      // 데이터가 복구되었는지 확인
      const listItems = page.locator('.shopping-list li');
      await expect(listItems).toHaveCount(2);

      // 체크 상태 확인
      const checkboxesAfterReload = page.locator('.checkbox');
      await expect(checkboxesAfterReload.nth(0)).toBeChecked();
      await expect(checkboxesAfterReload.nth(1)).not.toBeChecked();

      // 통계 확인
      await expect(page.locator('#totalCount')).toContainText('2');
      await expect(page.locator('#completedCount')).toContainText('1');
      await expect(page.locator('#remainingCount')).toContainText('1');
    });
  });

  test.describe('반응형 디자인', () => {
    test('데스크톱 뷰에서 정상 표시', async ({ page }) => {
      // 데스크톱 크기 설정 (기본 설정)
      await page.setViewportSize({ width: 1440, height: 900 });

      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      // UI 요소들이 모두 표시되는지 확인
      await expect(input).toBeVisible();
      await expect(addBtn).toBeVisible();
      await expect(page.locator('.stats')).toBeVisible();
      await expect(page.locator('.actions')).toBeVisible();
    });

    test('태블릿 뷰에서 정상 표시', async ({ page }) => {
      // 태블릿 크기 설정
      await page.setViewportSize({ width: 768, height: 1024 });

      const input = page.locator('#itemInput');
      await expect(input).toBeVisible();

      // 아이템 추가
      await input.fill('우유');
      const addBtn = page.locator('#addBtn');
      await addBtn.click();

      // 모든 요소가 접근 가능한지 확인
      const listItems = page.locator('.shopping-list li');
      await expect(listItems).toHaveCount(1);
      await expect(listItems).toBeVisible();
    });

    test('모바일 뷰에서 정상 표시', async ({ page }) => {
      // 모바일 크기 설정
      await page.setViewportSize({ width: 480, height: 640 });

      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      // 모든 요소가 표시되는지 확인
      await expect(input).toBeVisible();
      await expect(addBtn).toBeVisible();

      // 버튼이 클릭 가능한 사이즈인지 확인
      const addBtnBox = await addBtn.boundingBox();
      expect(addBtnBox.height).toBeGreaterThanOrEqual(40); // 최소 터치 크기

      // 아이템 추가
      await input.fill('우유');
      await addBtn.click();

      const deleteBtn = page.locator('.delete-btn').first();
      const deleteBtnBox = await deleteBtn.boundingBox();
      expect(deleteBtnBox.height).toBeGreaterThanOrEqual(40); // 최소 터치 크기
    });

    test('작은 모바일 뷰에서 정상 표시', async ({ page }) => {
      // 작은 모바일 크기 설정
      await page.setViewportSize({ width: 320, height: 568 });

      const input = page.locator('#itemInput');
      await expect(input).toBeVisible();

      // 입력 가능한지 확인
      await input.fill('우유');

      const addBtn = page.locator('#addBtn');
      await addBtn.click();

      // 아이템이 올바르게 표시되는지 확인
      const listItems = page.locator('.shopping-list li');
      await expect(listItems).toHaveCount(1);
    });
  });

  test.describe('접근성 및 사용성', () => {
    test('입력 필드에 포커스 가능', async ({ page }) => {
      const input = page.locator('#itemInput');

      await input.focus();
      await expect(input).toBeFocused();
    });

    test('탭 키로 요소 간 네비게이션', async ({ page }) => {
      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      // 입력 필드에 포커스
      await input.focus();

      // 탭 키로 버튼으로 이동
      await input.press('Tab');
      await expect(addBtn).toBeFocused();
    });

    test('XSS 방지: 특수 문자 안전하게 처리', async ({ page }) => {
      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      // XSS 시도: HTML 태그 포함
      const maliciousInput = '<script>alert("XSS")</script>';

      await input.fill(maliciousInput);
      await addBtn.click();

      // 텍스트가 그대로 표시되는지 확인 (HTML로 파싱되지 않음)
      const itemText = page.locator('.item-text');
      const textContent = await itemText.textContent();

      expect(textContent).toBe(maliciousInput);

      // 스크립트가 실행되지 않았는지 확인 (에러가 없어야 함)
      const errors = await page.evaluate(() => {
        return window.JSGlobalData?.errors || [];
      });

      // 페이지가 정상 작동함을 확인
      const listItems = page.locator('.shopping-list li');
      await expect(listItems).toHaveCount(1);
    });

    test('빈 입력 필드에서 엔터 누르기 무시', async ({ page }) => {
      const input = page.locator('#itemInput');

      // 빈 입력 필드에서 엔터
      await input.press('Enter');

      // 아이템이 추가되지 않았는지 확인
      const listItems = page.locator('.shopping-list li');
      await expect(listItems).toHaveCount(0);
    });
  });

  test.describe('복합 시나리오', () => {
    test('완전한 쇼핑 플로우', async ({ page }) => {
      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      // 1단계: 여러 물건 추가
      const shoppingItems = ['우유', '계란', '치즈', '요구르트', '버터'];

      for (const item of shoppingItems) {
        await input.fill(item);
        await addBtn.click();
      }

      // 통계 확인
      await expect(page.locator('#totalCount')).toContainText('5');
      await expect(page.locator('#remainingCount')).toContainText('5');

      // 2단계: 일부 물건 구매 표시
      const checkboxes = page.locator('.checkbox');
      await checkboxes.nth(0).click(); // 우유
      await checkboxes.nth(2).click(); // 치즈
      await checkboxes.nth(4).click(); // 버터

      // 통계 확인
      await expect(page.locator('#completedCount')).toContainText('3');
      await expect(page.locator('#remainingCount')).toContainText('2');

      // 3단계: 완료된 항목 삭제
      const clearBtn = page.locator('#clearBtn');
      await clearBtn.click();

      page.on('dialog', dialog => dialog.accept());
      await page.waitForTimeout(500);

      // 완료되지 않은 항목만 남음
      const listItems = page.locator('.shopping-list li');
      await expect(listItems).toHaveCount(2);

      const itemTexts = page.locator('.item-text');
      await expect(itemTexts.nth(0)).toContainText('계란');
      await expect(itemTexts.nth(1)).toContainText('요구르트');

      // 통계 확인
      await expect(page.locator('#totalCount')).toContainText('2');
      await expect(page.locator('#completedCount')).toContainText('0');
      await expect(page.locator('#remainingCount')).toContainText('2');

      // 4단계: 페이지 새로고침 후 데이터 복구 확인
      await page.reload();

      const itemsAfterReload = page.locator('.shopping-list li');
      await expect(itemsAfterReload).toHaveCount(2);
    });

    test('반복적인 체크/체크해제', async ({ page }) => {
      const input = page.locator('#itemInput');
      const addBtn = page.locator('#addBtn');

      // 아이템 추가
      await input.fill('우유');
      await addBtn.click();

      const checkbox = page.locator('.checkbox').first();

      // 반복적으로 체크/체크해제
      for (let i = 0; i < 5; i++) {
        await checkbox.click();

        if (i % 2 === 0) {
          await expect(checkbox).toBeChecked();
          await expect(page.locator('#completedCount')).toContainText('1');
        } else {
          await expect(checkbox).not.toBeChecked();
          await expect(page.locator('#completedCount')).toContainText('0');
        }
      }
    });
  });
});
