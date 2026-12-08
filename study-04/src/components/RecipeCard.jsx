import { useState } from 'react';

const DIFFICULTY_COLORS = {
  '초급': '#4caf50',
  '중급': '#ff9800',
  '고급': '#f44336',
};

const DIFFICULTY_EMOJI = {
  '초급': '⭐',
  '중급': '⭐⭐',
  '고급': '⭐⭐⭐',
};

export default function RecipeCard({ recipe, onSelect }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="recipe-card">
      <div className="recipe-card-header">
        <h3 className="recipe-title">🍳 {recipe.name}</h3>
        <span className="recipe-difficulty" style={{ color: DIFFICULTY_COLORS[recipe.difficulty] }}>
          {DIFFICULTY_EMOJI[recipe.difficulty]} {recipe.difficulty}
        </span>
      </div>

      <p className="recipe-description">{recipe.description}</p>

      <div className="recipe-meta">
        <span className="meta-item">⏱️ {recipe.cookTime}분</span>
        <span className="meta-item">👥 {recipe.servings}인분</span>
      </div>

      <div className="recipe-ingredients">
        <h4>✓ 사용 재료</h4>
        <div className="ingredients-list">
          {recipe.usedIngredients.map((ing, idx) => (
            <span key={idx} className="ingredient-tag">{ing}</span>
          ))}
        </div>
      </div>

      {isExpanded && (
        <div className="recipe-expanded">
          <div className="recipe-steps">
            <h4>👨‍🍳 조리 과정</h4>
            <ol className="steps-list">
              {recipe.steps.map((step) => (
                <li key={step.step}>
                  <strong>Step {step.step}:</strong> {step.instruction}
                </li>
              ))}
            </ol>
          </div>

          {recipe.tips && (
            <div className="recipe-tips">
              <h4>💡 조리팁</h4>
              <p>{recipe.tips}</p>
            </div>
          )}

          {recipe.nutritionInfo && (
            <div className="recipe-nutrition">
              <h4>🥗 영양 정보</h4>
              <p>{recipe.nutritionInfo}</p>
            </div>
          )}
        </div>
      )}

      <div className="recipe-actions">
        <button
          className="btn-toggle"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          {isExpanded ? '▲ 접기' : '▼ 더보기'}
        </button>
        <button
          className="btn-select"
          onClick={() => onSelect(recipe)}
        >
          선택
        </button>
      </div>
    </div>
  );
}
