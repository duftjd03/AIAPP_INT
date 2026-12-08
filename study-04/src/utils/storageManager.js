// LocalStorage 관리 유틸

const STORAGE_KEY = 'fridge_recipes';

// 프로필 초기화
function initializeProfile() {
  const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  return {
    userId,
    username: `사용자_${userId.slice(5, 10)}`,
    email: null,
    createdAt: new Date().toISOString(),
    preferences: {
      dietType: '무관',
      cookingLevel: '중급',
      favoriteCategories: [],
      allergies: []
    },
    stats: {
      totalRecipesSaved: 0,
      totalCookings: 0,
      favoriteRecipes: 0
    }
  };
}

// 데이터 로드
export const loadData = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      const initialData = {
        user: initializeProfile(),
        recipes: [],
        lastUpdated: new Date().toISOString()
      };
      saveData(initialData);
      return initialData;
    }
    return JSON.parse(data);
  } catch (error) {
    console.error('데이터 로드 실패:', error);
    return {
      user: initializeProfile(),
      recipes: [],
      lastUpdated: new Date().toISOString()
    };
  }
};

// 데이터 저장
export const saveData = (data) => {
  try {
    data.lastUpdated = new Date().toISOString();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error('데이터 저장 실패:', error);
    return false;
  }
};

// 프로필 업데이트
export const updateProfile = (profileUpdates) => {
  const data = loadData();
  data.user = { ...data.user, ...profileUpdates };
  saveData(data);
  return data.user;
};

// 레시피 저장
export const saveRecipe = (recipe) => {
  const data = loadData();
  const recipeWithMeta = {
    recipeId: `recipe_${Date.now()}`,
    ...recipe,
    savedAt: new Date().toISOString(),
    rating: null,
    notes: '',
    cooked: false,
    cookedDates: []
  };

  data.recipes.push(recipeWithMeta);
  data.user.stats.totalRecipesSaved = data.recipes.length;
  saveData(data);
  return recipeWithMeta;
};

// 레시피 삭제
export const deleteRecipe = (recipeId) => {
  const data = loadData();
  data.recipes = data.recipes.filter(r => r.recipeId !== recipeId);
  data.user.stats.totalRecipesSaved = data.recipes.length;
  saveData(data);
};

// 레시피 업데이트
export const updateRecipe = (recipeId, updates) => {
  const data = loadData();
  const index = data.recipes.findIndex(r => r.recipeId === recipeId);
  if (index !== -1) {
    data.recipes[index] = { ...data.recipes[index], ...updates };
    saveData(data);
    return data.recipes[index];
  }
  return null;
};

// 저장된 레시피 조회
export const getSavedRecipes = (filters = {}) => {
  const data = loadData();
  let recipes = [...data.recipes];

  // 필터 적용
  if (filters.status) {
    if (filters.status === 'cooked') {
      recipes = recipes.filter(r => r.cooked);
    } else if (filters.status === 'uncooked') {
      recipes = recipes.filter(r => !r.cooked);
    }
  }

  if (filters.favorite) {
    recipes = recipes.filter(r => r.rating && r.rating >= 4);
  }

  // 정렬 적용
  if (filters.sortBy) {
    switch (filters.sortBy) {
      case 'newest':
        recipes.sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt));
        break;
      case 'name':
        recipes.sort((a, b) => a.name.localeCompare(b.name, 'ko'));
        break;
      case 'rating':
        recipes.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'cookTime':
        recipes.sort((a, b) => parseInt(a.cookTime) - parseInt(b.cookTime));
        break;
      default:
        break;
    }
  }

  return recipes;
};

// 단일 레시피 조회
export const getRecipeById = (recipeId) => {
  const data = loadData();
  return data.recipes.find(r => r.recipeId === recipeId);
};

// 프로필 조회
export const getProfile = () => {
  const data = loadData();
  return data.user;
};

// 통계 업데이트
export const updateStats = (statKey, value) => {
  const data = loadData();
  data.user.stats[statKey] = value;
  saveData(data);
  return data.user.stats;
};

// 요리 완료 표시
export const markAsCooked = (recipeId) => {
  const recipe = getRecipeById(recipeId);
  if (recipe) {
    const cookedDates = recipe.cookedDates || [];
    cookedDates.push(new Date().toISOString());

    updateRecipe(recipeId, {
      cooked: true,
      cookedDates
    });

    const data = loadData();
    data.user.stats.totalCookings = (data.user.stats.totalCookings || 0) + 1;
    saveData(data);
  }
};

// 별점 추가
export const setRecipeRating = (recipeId, rating) => {
  const data = loadData();
  const recipe = getRecipeById(recipeId);
  if (recipe) {
    updateRecipe(recipeId, { rating });

    // 즐겨찾기 개수 업데이트
    const favorites = getSavedRecipes({ favorite: true }).length;
    data.user.stats.favoriteRecipes = favorites;
    saveData(data);
  }
};

// 메모 추가
export const setRecipeNotes = (recipeId, notes) => {
  updateRecipe(recipeId, { notes });
};
