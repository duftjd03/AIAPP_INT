import { useState, useRef, useEffect } from 'react';
import { sendMessage, validateApiKey } from './utils/openrouter';
import { analyzeImage, validateAnalysisResult } from './utils/imageAnalyzer';
import { generateRecipes, validateRecipeResult } from './utils/recipeGenerator';
import { fileToBase64 } from './utils/imageValidator';
import { saveRecipe } from './utils/storageManager';
import ImageUpload from './components/ImageUpload';
import AnalysisProgress from './components/AnalysisProgress';
import IngredientsList from './components/IngredientsList';
import RecipeInput from './components/RecipeInput';
import RecipeList from './components/RecipeList';
import RecipeDetail from './components/RecipeDetail';
import UserProfile from './components/UserProfile';
import SavedRecipes from './components/SavedRecipes';
import './styles/imageUpload.css';
import './styles/recipe.css';
import './styles/profile.css';

export default function App() {
  // Chat states
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [apiKeyValid, setApiKeyValid] = useState(null);
  const chatEndRef = useRef(null);

  // Page mode
  const [currentPage, setCurrentPage] = useState('home'); // home, chat, fridge, recipe-generator, recipe-list, recipe-detail, profile, saved-recipes

  // Fridge states
  const [fridgeStep, setFridgeStep] = useState(1); // 1: upload, 2: analyzing, 3: ingredients, 4: recipe-loading, 5: recipe-list, 6: recipe-detail
  const [analysisResult, setAnalysisResult] = useState(null);
  const [recipeResult, setRecipeResult] = useState(null);
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  // Check API key on mount
  useEffect(() => {
    const checkApiKey = async () => {
      const isValid = await validateApiKey();
      setApiKeyValid(isValid);
    };
    checkApiKey();
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    if (!apiKeyValid) {
      setError('API 키가 유효하지 않습니다. .env 파일을 확인하세요.');
      return;
    }

    const userMessage = input.trim();
    setInput('');
    setError(null);

    // Add user message to UI
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    // Prepare messages for API
    const apiMessages = [
      ...messages,
      { role: 'user', content: userMessage }
    ];

    // Call API
    const result = await sendMessage(apiMessages, {
      temperature: 0.7,
      maxTokens: 2048,
      onError: (err) => setError(err.message)
    });

    setLoading(false);

    if (result.success) {
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: result.content }
      ]);
    } else {
      setError(result.error || '메시지 전송 중 오류가 발생했습니다.');
      // Remove the last user message if API call failed
      setMessages(prev => prev.slice(0, -1));
    }
  };

  const handleImageSelect = async (file) => {
    setError(null);
    setFridgeStep(2); // Show loading

    try {
      // Convert file to base64
      const base64 = await fileToBase64(file);

      // Call image analyzer with timeout
      const analysisPromise = analyzeImage(base64);
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('분석 요청 시간 초과. 네트워크를 확인하고 다시 시도해주세요.')), 30000)
      );

      const result = await Promise.race([analysisPromise, timeoutPromise]);

      if (!result.success) {
        setError(result.error);
        setFridgeStep(1);
        return;
      }

      // Validate result
      const validation = validateAnalysisResult(result.data);
      if (!validation.valid) {
        setError(validation.error);
        setFridgeStep(1);
        return;
      }

      // Set results
      setAnalysisResult(result.data);
      setFridgeStep(3);
    } catch (err) {
      setError(err.message || '이미지 분석 중 오류가 발생했습니다.');
      setFridgeStep(1);
    }
  };

  const handleRetakeImage = () => {
    setFridgeStep(1);
    setAnalysisResult(null);
    setError(null);
  };

  const handleAnalysisTimeout = () => {
    setError('분석 요청 시간 초과. 네트워크를 확인하고 다시 시도해주세요.');
    setFridgeStep(1);
  };

  const handleGenerateRecipes = async () => {
    if (!analysisResult) return;

    setError(null);
    setFridgeStep(4); // 로딩 화면

    try {
      // 타임아웃 설정 (30초)
      const recipePromise = generateRecipes(analysisResult.ingredients);
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('레시피 생성 요청 시간 초과. 다시 시도해주세요.')), 30000)
      );

      const result = await Promise.race([recipePromise, timeoutPromise]);

      if (!result.success) {
        setError(result.error);
        setFridgeStep(3);
        return;
      }

      // 결과 검증
      const validation = validateRecipeResult(result.data);
      if (!validation.valid) {
        setError(validation.error);
        setFridgeStep(3);
        return;
      }

      // 결과 저장
      setRecipeResult(result.data);
      setFridgeStep(5); // 레시피 목록 표시
    } catch (err) {
      setError(err.message || '레시피 생성 중 오류가 발생했습니다.');
      setFridgeStep(3);
    }
  };

  const handleSelectRecipe = (recipe) => {
    setSelectedRecipe(recipe);
    setFridgeStep(6); // 레시피 상세 표시
  };

  const handleSaveRecipe = (recipe, notes) => {
    try {
      const recipeWithNotes = {
        ...recipe,
        notes: notes || ''
      };

      saveRecipe(recipeWithNotes);

      setError(null);
      alert('레시피가 저장되었습니다!');
      setCurrentPage('profile');
    } catch (err) {
      setError('레시피 저장에 실패했습니다.');
    }
  };

  const handleBackToRecipes = () => {
    setSelectedRecipe(null);
    setFridgeStep(5);
  };

  const handleRetryRecipes = () => {
    setRecipeResult(null);
    setFridgeStep(3);
  };

  const handleRecipeInputGenerate = async (ingredientsData) => {
    setError(null);

    try {
      // 타임아웃 설정 (30초)
      const recipePromise = generateRecipes(ingredientsData.ingredients);
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('레시피 생성 요청 시간 초과. 다시 시도해주세요.')), 30000)
      );

      const result = await Promise.race([recipePromise, timeoutPromise]);

      if (!result.success) {
        setError(result.error);
        return;
      }

      // 결과 검증
      const validation = validateRecipeResult(result.data);
      if (!validation.valid) {
        setError(validation.error);
        return;
      }

      // 결과 저장 및 페이지 전환
      setRecipeResult(result.data);
      setCurrentPage('recipe-list');
    } catch (err) {
      setError(err.message || '레시피 생성 중 오류가 발생했습니다.');
    }
  };

  const renderFridgePage = () => {
    return (
      <div className="fridge-page">
        <div className="page-header">
          <button
            className="back-button"
            onClick={() => setCurrentPage('home')}
          >
            ← 돌아가기
          </button>
          <h1>🧊 냉장고 사진 분석</h1>
        </div>

        <div className="page-content">
          {error && (
            <div className="error-box">
              <strong>⚠️ 오류:</strong> {error}
              <button onClick={() => setError(null)}>닫기</button>
            </div>
          )}

          {fridgeStep === 1 && (
            <ImageUpload
              onImageSelect={handleImageSelect}
              onError={setError}
            />
          )}

          {fridgeStep === 2 && (
            <AnalysisProgress />
          )}

          {fridgeStep === 3 && analysisResult && (
            <IngredientsList
              result={analysisResult}
              onNext={handleGenerateRecipes}
              onRetake={handleRetakeImage}
            />
          )}

          {fridgeStep === 4 && (
            <AnalysisProgress />
          )}

          {fridgeStep === 5 && recipeResult && (
            <RecipeList
              recipes={recipeResult.recipes}
              recommendations={recipeResult.recommendations}
              onSelectRecipe={handleSelectRecipe}
              onRetry={handleRetryRecipes}
            />
          )}

          {fridgeStep === 6 && selectedRecipe && (
            <RecipeDetail
              recipe={selectedRecipe}
              onBack={handleBackToRecipes}
              onSave={handleSaveRecipe}
            />
          )}
        </div>
      </div>
    );
  };

  const renderRecipeGeneratorPage = () => {
    return (
      <div className="fridge-page">
        <div className="page-content">
          {error && (
            <div className="error-box">
              <strong>⚠️ 오류:</strong> {error}
              <button onClick={() => setError(null)}>닫기</button>
            </div>
          )}

          <RecipeInput
            onGenerate={handleRecipeInputGenerate}
            onBack={() => setCurrentPage('home')}
          />
        </div>
      </div>
    );
  };

  const renderRecipeListPage = () => {
    return (
      <div className="fridge-page">
        <div className="page-header">
          <button
            className="back-button"
            onClick={() => {
              setRecipeResult(null);
              setCurrentPage('home');
            }}
          >
            ← 돌아가기
          </button>
          <h1>🍳 추천 레시피</h1>
        </div>

        <div className="page-content">
          {error && (
            <div className="error-box">
              <strong>⚠️ 오류:</strong> {error}
              <button onClick={() => setError(null)}>닫기</button>
            </div>
          )}

          {recipeResult && (
            <RecipeList
              recipes={recipeResult.recipes}
              recommendations={recipeResult.recommendations}
              onSelectRecipe={(recipe) => {
                setSelectedRecipe(recipe);
                setCurrentPage('recipe-detail');
              }}
              onRetry={() => setCurrentPage('recipe-generator')}
            />
          )}
        </div>
      </div>
    );
  };

  const renderRecipeDetailPage = () => {
    return (
      <div className="fridge-page">
        <div className="page-content">
          {selectedRecipe && (
            <RecipeDetail
              recipe={selectedRecipe}
              onBack={() => setCurrentPage('recipe-list')}
              onSave={handleSaveRecipe}
            />
          )}
        </div>
      </div>
    );
  };

  const renderChatPage = () => {
    return (
      <div className="app">
        <div className="app-header">
          <button
            className="back-button"
            onClick={() => setCurrentPage('home')}
          >
            ← 돌아가기
          </button>
          <h1>🤖 AI Chat</h1>
          <p>OpenRouter API를 통한 Claude AI 채팅</p>
          {apiKeyValid === false && (
            <p style={{ color: '#ffcccb', marginTop: '8px' }}>
              ⚠️ API 키 검증 실패
            </p>
          )}
        </div>

        <div className="chat-container">
          {messages.length === 0 ? (
            <div className="empty-state">
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>💬</div>
              <p>안녕하세요! 무엇을 도와드릴까요?</p>
              <small style={{ marginTop: '8px', opacity: 0.7 }}>
                아래에 메시지를 입력하여 시작하세요.
              </small>
            </div>
          ) : (
            <>
              {messages.map((msg, idx) => (
                <div key={idx} className={`message ${msg.role}`}>
                  <div className="message-content">{msg.content}</div>
                </div>
              ))}
              {loading && (
                <div className="message assistant">
                  <div className="message-content">
                    <div className="loading-dot"></div>
                    <div className="loading-dot"></div>
                    <div className="loading-dot"></div>
                  </div>
                </div>
              )}
            </>
          )}
          <div ref={chatEndRef} />
        </div>

        {error && (
          <div className="error-box">
            <strong>⚠️ 오류:</strong> {error}
            <button onClick={() => setError(null)}>닫기</button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="input-area">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="메시지를 입력하세요..."
            disabled={loading || apiKeyValid === false}
          />
          <button type="submit" disabled={loading || !input.trim() || apiKeyValid === false}>
            {loading ? '전송 중...' : '전송'}
          </button>
        </form>
      </div>
    );
  };

  const renderHomePage = () => {
    return (
      <div className="home-page">
        <div className="home-header">
          <h1>🍳 AI Recipe Assistant</h1>
          <p>냉장고 사진으로 레시피를 추천받으세요!</p>
          <button
            className="btn-profile-header"
            onClick={() => setCurrentPage('profile')}
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              padding: '8px 16px',
              background: '#667eea',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600',
              transition: 'all 0.2s ease'
            }}
          >
            👤 내 프로필
          </button>
        </div>

        <div className="home-cards">
          <div className="feature-card fridge-card" onClick={() => setCurrentPage('fridge')}>
            <div className="card-icon">🧊</div>
            <h2>냉장고 분석</h2>
            <p>냉장고 사진을 찍어서</p>
            <p>재료를 자동으로 인식해보세요</p>
            <span className="card-status">Step 1 활성화</span>
          </div>

          <div className="feature-card chat-card" onClick={() => setCurrentPage('chat')}>
            <div className="card-icon">🤖</div>
            <h2>AI 채팅</h2>
            <p>Claude AI와 함께</p>
            <p>요리에 대해 대화해보세요</p>
            <span className="card-status">준비됨</span>
          </div>

          <div className="feature-card recipe-card" onClick={() => setCurrentPage('recipe-generator')}>
            <div className="card-icon">📝</div>
            <h2>직접 입력</h2>
            <p>재료를 직접 입력해서</p>
            <p>맛있는 레시피를 추천받으세요</p>
            <span className="card-status">Step 2 활성화</span>
          </div>
        </div>

        <div className="home-footer">
          <p>💡 팁: 냉장고 사진을 명확하게 찍을수록 더 정확한 재료 인식이 가능합니다!</p>
        </div>
      </div>
    );
  };

  const renderProfilePage = () => {
    return (
      <div className="fridge-page">
        <div className="page-content">
          <UserProfile
            onEdit={() => alert('프로필 편집 기능은 아직 구현 중입니다.')}
            onViewRecipes={() => setCurrentPage('saved-recipes')}
            onLogout={() => {
              setCurrentPage('home');
              alert('로그아웃되었습니다.');
            }}
          />
          <button
            className="back-button"
            onClick={() => setCurrentPage('home')}
            style={{
              position: 'absolute',
              top: '20px',
              left: '20px'
            }}
          >
            ← 돌아가기
          </button>
        </div>
      </div>
    );
  };

  const renderSavedRecipesPage = () => {
    return (
      <div className="fridge-page">
        <div className="page-content">
          <SavedRecipes
            onSelectRecipe={(recipe) => {
              alert('레시피 상세 보기는 아직 구현 중입니다.');
            }}
            onBack={() => setCurrentPage('profile')}
          />
        </div>
      </div>
    );
  };

  return (
    <>
      {currentPage === 'home' && renderHomePage()}
      {currentPage === 'chat' && renderChatPage()}
      {currentPage === 'fridge' && renderFridgePage()}
      {currentPage === 'recipe-generator' && renderRecipeGeneratorPage()}
      {currentPage === 'recipe-list' && renderRecipeListPage()}
      {currentPage === 'recipe-detail' && renderRecipeDetailPage()}
      {currentPage === 'profile' && renderProfilePage()}
      {currentPage === 'saved-recipes' && renderSavedRecipesPage()}
    </>
  );
}
