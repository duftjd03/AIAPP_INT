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

export default function RecipeDetail({ recipe, onBack, onSave }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [notes, setNotes] = useState('');

  const handleSave = () => {
    onSave(recipe, notes);
  };

  return (
    <div className="recipe-detail-container">
      <button className="btn-back" onClick={onBack}>
        ← 돌아가기
      </button>

      <div className="detail-header">
        <h1 className="detail-title">{recipe.name}</h1>
        <span className="detail-difficulty" style={{ color: DIFFICULTY_COLORS[recipe.difficulty] }}>
          {DIFFICULTY_EMOJI[recipe.difficulty]} {recipe.difficulty}
        </span>
      </div>

      <div className="detail-info">
        <div className="info-item">
          <span className="info-label">⏱️ 조리시간</span>
          <span className="info-value">{recipe.cookTime}분</span>
        </div>
        <div className="info-item">
          <span className="info-label">👥 인분</span>
          <span className="info-value">{recipe.servings}인분</span>
        </div>
      </div>

      <div className="detail-description">
        <p>{recipe.description}</p>
      </div>

      <div className="detail-section">
        <h2>✓ 필요한 재료</h2>
        <div className="ingredients-checklist">
          {recipe.usedIngredients.map((ingredient, idx) => (
            <label key={idx} className="ingredient-checkbox">
              <input type="checkbox" />
              <span>{ingredient}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="detail-section">
        <h2>👨‍🍳 단계별 조리 방법</h2>
        <div className="cooking-steps">
          <div className="step-counter">
            [{currentStep + 1}/{recipe.steps.length}]
          </div>

          <div className="current-step">
            <h3>Step {recipe.steps[currentStep].step}</h3>
            <p className="step-instruction">
              {recipe.steps[currentStep].instruction}
            </p>
          </div>

          <div className="step-controls">
            <button
              className="btn-step-prev"
              onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
              disabled={currentStep === 0}
            >
              ← 이전
            </button>
            <button
              className="btn-step-next"
              onClick={() => setCurrentStep(Math.min(recipe.steps.length - 1, currentStep + 1))}
              disabled={currentStep === recipe.steps.length - 1}
            >
              다음 →
            </button>
          </div>

          <div className="steps-progress">
            {recipe.steps.map((_, idx) => (
              <div
                key={idx}
                className={`progress-dot ${idx === currentStep ? 'active' : ''} ${idx < currentStep ? 'completed' : ''}`}
                onClick={() => setCurrentStep(idx)}
              />
            ))}
          </div>
        </div>
      </div>

      {recipe.tips && (
        <div className="detail-section">
          <h2>💡 조리팁</h2>
          <div className="tips-box">
            <p>{recipe.tips}</p>
          </div>
        </div>
      )}

      {recipe.nutritionInfo && (
        <div className="detail-section">
          <h2>🥗 영양 정보</h2>
          <div className="nutrition-box">
            <p>{recipe.nutritionInfo}</p>
          </div>
        </div>
      )}

      <div className="detail-section">
        <h2>📝 내 메모</h2>
        <textarea
          className="notes-input"
          placeholder="이 레시피에 대한 메모를 입력하세요..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows="4"
        />
      </div>

      <div className="detail-actions">
        <button className="btn-primary" onClick={handleSave}>
          💾 레시피 저장
        </button>
        <button className="btn-secondary" onClick={onBack}>
          뒤로 가기
        </button>
      </div>
    </div>
  );
}
