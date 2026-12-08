// Google Gemma 3 27B 모델을 사용한 이미지 분석

export const analyzeImage = async (imageBase64) => {
  const model = import.meta.env.VITE_IMAGE_ANALYZER_MODEL || 'google/gemma-3-27b-it:free';

  try {
    // 프록시 서버 사용 (localhost:3001)
    const baseUrl = 'http://localhost:3001';

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `이 냉장고 사진에서 보이는 모든 재료를 인식해주세요.

다음 형식으로 JSON 응답해주세요:
{
  "ingredients": [
    {
      "name": "재료명 (한글/영문)",
      "category": "채소/육류/유제품/곡류/기타",
      "quantity": "대략적 양 (예: 2개, 500g)",
      "freshness": "신선/양호/주의"
    }
  ],
  "total_count": 인식된 재료 수,
  "confidence": 분석 신뢰도 (0-100),
  "notes": "추가 메모"
}

응답은 JSON만 포함하세요. 다른 텍스트는 포함하지 마세요.`,
              },
              {
                type: 'image',
                image: imageBase64,
              }
            ]
          }
        ],
        temperature: 0.3,
        max_tokens: 2048,
      })
    });

    if (!response.ok) {
      let errorMsg = `API 오류: ${response.status}`;

      try {
        const errorData = await response.json();
        if (errorData.error?.message) {
          errorMsg = errorData.error.message;
        }
      } catch (e) {
        // 에러 응답 JSON 파싱 실패는 무시
      }

      if (response.status === 401) {
        throw new Error('API 키가 유효하지 않습니다');
      } else if (response.status === 429) {
        throw new Error('요청 제한 초과. 30초 후 시도해주세요');
      } else if (response.status === 503) {
        throw new Error('API 서버가 현재 사용 불가능합니다. 잠시 후 다시 시도해주세요.');
      } else {
        throw new Error(errorMsg);
      }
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
        error: '이미지 분석 결과를 파싱할 수 없습니다. 다시 시도해주세요.'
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
      error: error.message || '이미지 분석에 실패했습니다'
    };
  }
};

export const validateAnalysisResult = (result) => {
  if (!result || !Array.isArray(result.ingredients)) {
    return {
      valid: false,
      error: '이미지에서 재료를 인식할 수 없습니다. 다른 사진을 시도해주세요.'
    };
  }

  if (result.ingredients.length === 0) {
    return {
      valid: false,
      error: '인식된 재료가 없습니다. 더 명확한 냉장고 사진으로 다시 시도해주세요.'
    };
  }

  return { valid: true };
};
