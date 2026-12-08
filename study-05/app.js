let items = [];
const STORAGE_KEY = 'shoppingList';

const itemInput = document.getElementById('itemInput');
const addBtn = document.getElementById('addBtn');
const shoppingList = document.getElementById('shoppingList');
const emptyState = document.getElementById('emptyState');
const clearBtn = document.getElementById('clearBtn');
const resetBtn = document.getElementById('resetBtn');
const totalCount = document.getElementById('totalCount');
const completedCount = document.getElementById('completedCount');
const remainingCount = document.getElementById('remainingCount');

// 초기화
function init() {
  loadItems();
  renderList();
  updateStats();
}

// LocalStorage에서 아이템 불러오기
function loadItems() {
  const saved = localStorage.getItem(STORAGE_KEY);
  items = saved ? JSON.parse(saved) : [];
}

// LocalStorage에 아이템 저장
function saveItems() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

// 아이템 추가
function addItem() {
  const text = itemInput.value.trim();

  if (!text) {
    itemInput.focus();
    return;
  }

  const newItem = {
    id: Date.now(),
    text: text,
    completed: false,
    createdAt: new Date().toLocaleString('ko-KR')
  };

  items.push(newItem);
  saveItems();
  renderList();
  updateStats();
  itemInput.value = '';
  itemInput.focus();
}

// 아이템 삭제
function deleteItem(id) {
  items = items.filter(item => item.id !== id);
  saveItems();
  renderList();
  updateStats();
}

// 아이템 체크 토글
function toggleItem(id) {
  const item = items.find(item => item.id === id);
  if (item) {
    item.completed = !item.completed;
    saveItems();
    renderList();
    updateStats();
  }
}

// 완료된 아이템 모두 삭제
function clearCompleted() {
  const completedCount = items.filter(item => item.completed).length;

  if (completedCount === 0) {
    alert('완료된 항목이 없습니다.');
    return;
  }

  if (!confirm(`완료된 항목 ${completedCount}개를 삭제하시겠습니까?`)) {
    return;
  }

  items = items.filter(item => !item.completed);
  saveItems();
  renderList();
  updateStats();
}

// 전체 삭제
function resetAll() {
  if (items.length === 0) {
    alert('삭제할 항목이 없습니다.');
    return;
  }

  if (!confirm(`모든 항목(${items.length}개)을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.`)) {
    return;
  }

  items = [];
  saveItems();
  renderList();
  updateStats();
}

// 리스트 렌더링
function renderList() {
  shoppingList.innerHTML = '';

  if (items.length === 0) {
    emptyState.style.display = 'block';
    return;
  }

  emptyState.style.display = 'none';

  items.forEach(item => {
    const li = document.createElement('li');
    li.className = item.completed ? 'completed' : '';

    li.innerHTML = `
      <input
        type="checkbox"
        class="checkbox"
        ${item.completed ? 'checked' : ''}
        onchange="toggleItem(${item.id})"
      >
      <span class="item-text">${escapeHtml(item.text)}</span>
      <button class="delete-btn" onclick="deleteItem(${item.id})">삭제</button>
    `;

    shoppingList.appendChild(li);
  });
}

// 통계 업데이트
function updateStats() {
  const total = items.length;
  const completed = items.filter(item => item.completed).length;
  const remaining = total - completed;

  totalCount.textContent = total;
  completedCount.textContent = completed;
  remainingCount.textContent = remaining;
}

// XSS 방지: HTML 특수 문자 이스케이프
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// 이벤트 리스너
addBtn.addEventListener('click', addItem);
clearBtn.addEventListener('click', clearCompleted);
resetBtn.addEventListener('click', resetAll);

itemInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    addItem();
  }
});

// 엔터 키로 포커스 이동
itemInput.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') {
    e.preventDefault();
    addBtn.focus();
  }
});

addBtn.addEventListener('keydown', (e) => {
  if (e.key === 'Tab' && !e.shiftKey) {
    e.preventDefault();
    itemInput.focus();
  }
});

// 페이지 로드 시 초기화
document.addEventListener('DOMContentLoaded', init);
