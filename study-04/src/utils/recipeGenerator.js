// DeepSeek Chat v3.1을 사용한 레시피 생성

export const generateRecipes = async (ingredients) => {
  try {
    // 개발 환경에서는 프록시 서버 사용
    const baseUrl = import.meta.env.DEV
      ? 'http://localhost:3001'
      : import.meta.env.VITE_OPENROUTER_BASE_URL;

    const model = import.meta.env.VITE_RECIPE_GENERATOR_MODEL || 'deepseek/deepseek-chat-v3.1:free';

    const ingredientList = ingredients
      .map(ing => `- ${ing.name} (${ing.quantity})`)
      .join('\n');

    const response = await fetch(`${baseUrl}/api/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${import.meta.env.VITE_OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'user',
            content: `다음 재료들로 만들 수 있는 맛있는 레시피 3개를 추천해주세요.

사용 가능한 재료:
${ingredientList}

각 레시피는 다음 JSON 형식으로 응답해주세요:
{
  "recipes": [
    {
      "id": 1,
      "name": "레시피명",
      "description": "한 줄 설명",
      "difficulty": "초급/중급/고급",
      "cookTime": "조리시간(분)",
      "servings": "인분",
      "usedIngredients": ["재료1", "재료2"],
      "steps": [
        {
          "step": 1,
          "instruction": "상세 조리 과정"
        }
      ],
      "tips": "요리 팁 및 조언",
      "nutritionInfo": "간단한 영양 정보"
    }
  ],
  "recommendations": "전체 재료 활용도 및 추가 조언"
}

응답은 JSON만 포함하세요. 다른 텍스트는 포함하지 마세요.`
          }
        ],
        temperature: 0.7,
        max_tokens: 3000,
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `API 오류: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;

    // Parse JSON response
    const result = JSON.parse(content);
    return {
      success: true,
      data: result
    };
  } catch (error) {
    // Handle parsing errors
    if (error instanceof SyntaxError) {
      return {
        success: false,
        error: '레시피 생성 결과를 파싱할 수 없습니다. 다시 시도해주세요.'
      };
    }

    // 네트워크 오류 처리
    if (error instanceof TypeError) {
      return {
        success: false,
        error: '네트워크 연결 오류입니다. 인터넷 연결을 확인해주세요.'
      };
    }

    return {
      success: false,
      error: error.message || '레시피 생성에 실패했습니다'
    };
  }
};

export const validateRecipeResult = (result) => {
  if (!result || !Array.isArray(result.recipes)) {
    return {
      valid: false,
      error: '레시피 생성에 실패했습니다. 다시 시도해주세요.'
    };
  }

  if (result.recipes.length === 0) {
    return {
      valid: false,
      error: '생성된 레시피가 없습니다. 다시 시도해주세요.'
    };
  }

  return { valid: true };
};

// 레시피 필터링
export const filterRecipes = (recipes, filters) => {
  if (!filters || Object.keys(filters).length === 0) {
    return recipes;
  }

  return recipes.filter(recipe => {
    // 난이도 필터
    if (filters.difficulty && recipe.difficulty !== filters.difficulty) {
      return false;
    }

    // 조리 시간 필터
    if (filters.cookTime) {
      const time = parseInt(recipe.cookTime);
      if (filters.cookTime === '15' && time > 15) return false;
      if (filters.cookTime === '30' && time > 30) return false;
    }

    return true;
  });
};

// 레시피 정렬
export const sortRecipes = (recipes, sortBy) => {
  const sorted = [...recipes];

  switch (sortBy) {
    case 'cookTime':
      return sorted.sort((a, b) => parseInt(a.cookTime) - parseInt(b.cookTime));
    case 'difficulty':
      const difficultyOrder = { '초급': 0, '중급': 1, '고급': 2 };
      return sorted.sort((a, b) => difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty]);
    default:
      return sorted;
  }
};
