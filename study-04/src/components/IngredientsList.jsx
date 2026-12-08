import { useMemo } from 'react';

const CATEGORY_ICONS = {
  '채소': '🥬',
  '육류': '🥩',
  '유제품': '🧈',
  '곡류': '🌾',
  '기타': '📦',
};

const FRESHNESS_ICONS = {
  '신선': '✓',
  '양호': '⚠️',
  '주의': '❌',
};

const FRESHNESS_COLORS = {
  '신선': '#4caf50',
  '양호': '#ff9800',
  '주의': '#f44336',
};

export default function IngredientsList({ result, onNext, onRetake }) {
  const groupedIngredients = useMemo(() => {
    const groups = {};

    result.ingredients.forEach(ing => {
      const category = ing.category || '기타';
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(ing);
    });

    return Object.entries(groups).sort();
  }, [result.ingredients]);

  return (
    <div className="ingredients-list-container">
      <div className="ingredients-header">
        <h2>🥒 인식된 재료</h2>
        <div className="ingredients-meta">
          <span className="total-count">총 {result.total_count}개</span>
          <span className="confidence">
            신뢰도: {result.confidence}%
          </span>
        </div>
      </div>

      <div className="ingredients-content">
        {groupedIngredients.map(([category, ingredients]) => (
          <div key={category} className="ingredient-category">
            <h3 className="category-title">
              <span className="category-icon">{CATEGORY_ICONS[category] || '📦'}</span>
              {category}
              <span className="category-count">({ingredients.length}개)</span>
            </h3>
            <ul className="ingredients-items">
              {ingredients.map((ing, idx) => (
                <li key={idx} className="ingredient-item">
                  <span className="item-freshness" style={{
                    color: FRESHNESS_COLORS[ing.freshness]
                  }}>
                    {FRESHNESS_ICONS[ing.freshness]}
                  </span>
                  <span className="item-name">{ing.name}</span>
                  <span className="item-quantity">{ing.quantity}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {result.notes && (
        <div className="ingredients-notes">
          <p className="notes-label">📝 추가 메모</p>
          <p className="notes-text">{result.notes}</p>
        </div>
      )}

      <div className="ingredients-actions">
        <button className="btn-primary" onClick={onNext}>
          ➜ 다음: 레시피 추천
        </button>
        <button className="btn-secondary" onClick={onRetake}>
          🔄 재분석
        </button>
      </div>
    </div>
  );
}
