import { useState, useMemo } from 'react';
import RecipeCard from './RecipeCard';
import { filterRecipes, sortRecipes } from '../utils/recipeGenerator';

export default function RecipeList({ recipes, recommendations, onSelectRecipe, onRetry }) {
  const [selectedDifficulty, setSelectedDifficulty] = useState(null);
  const [selectedCookTime, setSelectedCookTime] = useState(null);
  const [sortBy, setSortBy] = useState('default');

  const filters = {
    difficulty: selectedDifficulty,
    cookTime: selectedCookTime,
  };

  const filteredRecipes = useMemo(() => {
    let result = filterRecipes(recipes, filters);
    result = sortRecipes(result, sortBy);
    return result;
  }, [recipes, filters, sortBy]);

  return (
    <div className="recipe-list-container">
      <div className="recipe-list-header">
        <h2>🍳 추천 레시피</h2>
        <p className="recipe-count">총 {recipes.length}개의 레시피</p>
      </div>

      {recommendations && (
        <div className="recommendations-box">
          <p className="recommendations-text">{recommendations}</p>
        </div>
      )}

      <div className="recipe-controls">
        <div className="filter-section">
          <h3>필터</h3>

          <div className="filter-group">
            <label>난이도:</label>
            <div className="filter-buttons">
              {['초급', '중급', '고급'].map((level) => (
                <button
                  key={level}
                  className={`filter-btn ${selectedDifficulty === level ? 'active' : ''}`}
                  onClick={() => setSelectedDifficulty(selectedDifficulty === level ? null : level)}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <label>조리 시간:</label>
            <div className="filter-buttons">
              {['15', '30'].map((time) => (
                <button
                  key={time}
                  className={`filter-btn ${selectedCookTime === time ? 'active' : ''}`}
                  onClick={() => setSelectedCookTime(selectedCookTime === time ? null : time)}
                >
                  {time}분 이내
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="sort-section">
          <h3>정렬</h3>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="sort-select"
          >
            <option value="default">기본 순서</option>
            <option value="cookTime">조리 시간 (짧은 순)</option>
            <option value="difficulty">난이도 (낮은 순)</option>
          </select>
        </div>
      </div>

      <div className="recipes-grid">
        {filteredRecipes.length > 0 ? (
          filteredRecipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              onSelect={onSelectRecipe}
            />
          ))
        ) : (
          <div className="no-recipes">
            <p>조건에 맞는 레시피가 없습니다.</p>
            <button className="btn-clear" onClick={() => {
              setSelectedDifficulty(null);
              setSelectedCookTime(null);
              setSortBy('default');
            }}>
              필터 초기화
            </button>
          </div>
        )}
      </div>

      <div className="recipe-list-actions">
        <button className="btn-retry" onClick={onRetry}>
          🔄 다시 추천받기
        </button>
      </div>
    </div>
  );
}
