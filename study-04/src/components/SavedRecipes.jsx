import { useState, useMemo } from 'react';
import { getSavedRecipes } from '../utils/storageManager';

const DIFFICULTY_EMOJI = {
  '초급': '⭐',
  '중급': '⭐⭐',
  '고급': '⭐⭐⭐',
};

export default function SavedRecipes({ onSelectRecipe, onBack }) {
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterFavorite, setFilterFavorite] = useState(false);
  const [sortBy, setSortBy] = useState('newest');

  const filters = {
    status: filterStatus === 'all' ? null : filterStatus,
    favorite: filterFavorite,
    sortBy
  };

  const recipes = useMemo(() => {
    return getSavedRecipes(filters);
  }, [filterStatus, filterFavorite, sortBy]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ko-KR');
  };

  return (
    <div className="saved-recipes-container">
      <button className="btn-back" onClick={onBack}>
        ← 돌아가기
      </button>

      <div className="saved-recipes-header">
        <h1>📚 저장한 레시피</h1>
        <p className="recipe-count">총 {recipes.length}개</p>
      </div>

      <div className="saved-recipes-controls">
        <div className="filter-group">
          <h3>필터</h3>
          <div className="filter-buttons">
            {[
              { value: 'all', label: '전체' },
              { value: 'uncooked', label: '미요리' },
              { value: 'cooked', label: '완료' }
            ].map(option => (
              <button
                key={option.value}
                className={`filter-btn ${filterStatus === option.value ? 'active' : ''}`}
                onClick={() => setFilterStatus(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div style={{ marginTop: '12px' }}>
            <button
              className={`filter-btn ${filterFavorite ? 'active' : ''}`}
              onClick={() => setFilterFavorite(!filterFavorite)}
            >
              ★ 즐겨찾기만
            </button>
          </div>
        </div>

        <div className="sort-group">
          <h3>정렬</h3>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="sort-select"
          >
            <option value="newest">저장순</option>
            <option value="name">이름순</option>
            <option value="rating">별점순</option>
            <option value="cookTime">조리시간순</option>
          </select>
        </div>
      </div>

      <div className="saved-recipes-list">
        {recipes.length === 0 ? (
          <div className="empty-state">
            <p>저장된 레시피가 없습니다.</p>
          </div>
        ) : (
          recipes.map((recipe) => (
            <div
              key={recipe.recipeId}
              className="recipe-row"
              onClick={() => onSelectRecipe(recipe)}
            >
              <div className="recipe-row-content">
                <div className="recipe-row-title">
                  <h3>{recipe.name}</h3>
                  {recipe.rating && (
                    <span className="recipe-rating">
                      {'⭐'.repeat(Math.round(recipe.rating))} ({recipe.rating.toFixed(1)})
                    </span>
                  )}
                </div>

                <div className="recipe-row-meta">
                  <span className="meta-item">
                    ⏱️ {recipe.cookTime}분
                  </span>
                  <span className="meta-item">
                    {DIFFICULTY_EMOJI[recipe.difficulty]} {recipe.difficulty}
                  </span>
                  <span className={`meta-item status ${recipe.cooked ? 'completed' : ''}`}>
                    {recipe.cooked ? '✓ 완료' : '미요리'}
                  </span>
                </div>

                <div className="recipe-row-dates">
                  <span className="date">저장: {formatDate(recipe.savedAt)}</span>
                  {recipe.cookedDates && recipe.cookedDates.length > 0 && (
                    <span className="date">
                      마지막 요리: {formatDate(recipe.cookedDates[recipe.cookedDates.length - 1])}
                    </span>
                  )}
                </div>
              </div>

              <div className="recipe-row-arrow">
                →
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
