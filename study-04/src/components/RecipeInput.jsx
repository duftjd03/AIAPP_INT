import { useState } from 'react';

const CATEGORIES = ['채소', '육류', '유제품', '곡류', '양념', '기타'];

export default function RecipeInput({ onGenerate, onBack }) {
  const [ingredients, setIngredients] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('채소');
  const [inputQuantity, setInputQuantity] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddIngredient = () => {
    if (!inputValue.trim()) {
      alert('재료명을 입력해주세요.');
      return;
    }
    if (!inputQuantity.trim()) {
      alert('수량을 입력해주세요.');
      return;
    }

    const newIngredient = {
      name: inputValue.trim(),
      category: selectedCategory,
      quantity: inputQuantity.trim(),
      freshness: '양호'
    };

    setIngredients([...ingredients, newIngredient]);
    setInputValue('');
    setInputQuantity('');
  };

  const handleRemoveIngredient = (index) => {
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const handleGenerateRecipes = async () => {
    if (ingredients.length === 0) {
      alert('최소 1개 이상의 재료를 입력해주세요.');
      return;
    }

    setLoading(true);

    try {
      await onGenerate({
        ingredients,
        total_count: ingredients.length,
        confidence: 100,
        notes: '사용자가 직접 입력한 재료'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleAddIngredient();
    }
  };

  return (
    <div className="recipe-input-container">
      <button className="btn-back" onClick={onBack}>
        ← 돌아가기
      </button>

      <div className="input-header">
        <h1>🍳 직접 입력으로 레시피 생성</h1>
        <p>만들고 싶은 요리에 필요한 재료를 입력하세요</p>
      </div>

      <div className="input-form">
        <h2>재료 추가</h2>

        <div className="form-group">
          <label>카테고리</label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="category-select"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>재료명</label>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="예: 계란, 당근, 소금 등"
            className="ingredient-input"
          />
        </div>

        <div className="form-group">
          <label>수량</label>
          <input
            type="text"
            value={inputQuantity}
            onChange={(e) => setInputQuantity(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="예: 2개, 500g, 1L 등"
            className="quantity-input"
          />
        </div>

        <button
          className="btn-add-ingredient"
          onClick={handleAddIngredient}
          disabled={loading}
        >
          ➕ 재료 추가
        </button>
      </div>

      <div className="ingredients-display">
        <h2>추가된 재료 ({ingredients.length}개)</h2>

        {ingredients.length === 0 ? (
          <p className="empty-message">아직 추가된 재료가 없습니다.</p>
        ) : (
          <div className="ingredients-list">
            {CATEGORIES.map((category) => {
              const categoryItems = ingredients.filter(ing => ing.category === category);

              if (categoryItems.length === 0) return null;

              return (
                <div key={category} className="category-group">
                  <h3 className="category-label">
                    {category} ({categoryItems.length}개)
                  </h3>
                  <div className="category-items">
                    {categoryItems.map((ingredient, idx) => {
                      const globalIdx = ingredients.indexOf(ingredient);
                      return (
                        <div key={idx} className="ingredient-item-display">
                          <div className="ingredient-info">
                            <span className="ingredient-name">{ingredient.name}</span>
                            <span className="ingredient-quantity">{ingredient.quantity}</span>
                          </div>
                          <button
                            className="btn-remove"
                            onClick={() => handleRemoveIngredient(globalIdx)}
                            disabled={loading}
                          >
                            ✕
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="input-actions">
        <button
          className={`btn-generate ${loading ? 'loading' : ''}`}
          onClick={handleGenerateRecipes}
          disabled={ingredients.length === 0 || loading}
        >
          {loading ? '🔄 레시피 생성 중...' : '🎯 레시피 생성'}
        </button>
        <button
          className="btn-clear-all"
          onClick={() => {
            if (window.confirm('모든 재료를 삭제하시겠습니까?')) {
              setIngredients([]);
            }
          }}
          disabled={ingredients.length === 0 || loading}
        >
          🗑️ 전체 삭제
        </button>
      </div>
    </div>
  );
}
