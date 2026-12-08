/**
 * OpenRouter API Client
 * Safely handles API key and requests to OpenRouter
 */

const API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;
// 개발 환경에서는 프록시 서버 사용, 프로덕션에서는 직접 API 호출
const BASE_URL = import.meta.env.DEV
  ? 'http://localhost:3001'
  : import.meta.env.VITE_OPENROUTER_BASE_URL || 'https://api.openrouter.ai/api/v1';
const DEFAULT_MODEL = import.meta.env.VITE_OPENROUTER_MODEL || 'claude-3.5-sonnet';

// Validate API key exists
if (!API_KEY) {
  console.warn(
    '⚠️ Warning: VITE_OPENROUTER_API_KEY environment variable is not set. ' +
    'API requests will fail. Please check your .env file.'
  );
}

/**
 * Send a message to OpenRouter API
 * @param {Array} messages - Array of message objects with role and content
 * @param {Object} options - Additional options
 * @returns {Promise<Object>} - API response
 */
export async function sendMessage(messages, options = {}) {
  const {
    model = DEFAULT_MODEL,
    temperature = 0.7,
    maxTokens = 2048,
    onError = null
  } = options;

  try {
    // Validate input
    if (!Array.isArray(messages) || messages.length === 0) {
      throw new Error('Messages must be a non-empty array');
    }

    if (!API_KEY) {
      throw new Error(
        'API key is not configured. Please set VITE_OPENROUTER_API_KEY in your .env file'
      );
    }

    // Build request
    const requestBody = {
      model,
      messages,
      temperature,
      max_tokens: maxTokens
    };

    // Send request
    const response = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': window.location.origin,
        'X-Title': 'AI App'
      },
      body: JSON.stringify(requestBody)
    });

    // Handle errors
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage = errorData.error?.message || `API Error: ${response.status}`;
      throw new Error(errorMessage);
    }

    const data = await response.json();

    // Extract response text
    if (data.choices && data.choices[0]?.message?.content) {
      return {
        success: true,
        content: data.choices[0].message.content,
        model: data.model,
        usage: data.usage,
        raw: data
      };
    }

    throw new Error('Unexpected API response format');
  } catch (error) {
    console.error('OpenRouter API Error:', error);

    // Call error handler if provided
    if (typeof onError === 'function') {
      onError(error);
    }

    return {
      success: false,
      error: error.message,
      content: null
    };
  }
}

/**
 * Stream a message from OpenRouter API
 * @param {Array} messages - Array of message objects
 * @param {Function} onChunk - Callback for each streamed chunk
 * @param {Object} options - Additional options
 * @returns {Promise<void>}
 */
export async function streamMessage(messages, onChunk, options = {}) {
  const {
    model = DEFAULT_MODEL,
    temperature = 0.7,
    maxTokens = 2048,
    onError = null
  } = options;

  try {
    if (!Array.isArray(messages) || messages.length === 0) {
      throw new Error('Messages must be a non-empty array');
    }

    if (!API_KEY) {
      throw new Error('API key is not configured');
    }

    const requestBody = {
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
      stream: true
    };

    const response = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': window.location.origin,
        'X-Title': 'AI App'
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') continue;

          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices[0]?.delta?.content;
            if (content && typeof onChunk === 'function') {
              onChunk(content);
            }
          } catch (e) {
            // Ignore JSON parse errors
          }
        }
      }
    }
  } catch (error) {
    console.error('OpenRouter Stream Error:', error);
    if (typeof onError === 'function') {
      onError(error);
    }
  }
}

/**
 * Get available models from OpenRouter
 * @returns {Promise<Array>} - List of available models
 */
export async function getAvailableModels() {
  try {
    const response = await fetch(`${BASE_URL}/models`, {
      headers: {
        'Authorization': `Bearer ${API_KEY}`
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch models: ${response.status}`);
    }

    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error('Failed to fetch models:', error);
    return [];
  }
}

/**
 * Check API key validity
 * @returns {Promise<boolean>} - True if API key is valid
 */
export async function validateApiKey() {
  try {
    if (!API_KEY) {
      return false;
    }

    const response = await fetch(`${BASE_URL}/models`, {
      headers: {
        'Authorization': `Bearer ${API_KEY}`
      }
    });

    return response.ok;
  } catch {
    return false;
  }
}
