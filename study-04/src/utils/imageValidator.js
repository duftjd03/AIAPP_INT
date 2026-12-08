// 이미지 유효성 검증 유틸

const ALLOWED_FORMATS = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE = import.meta.env.VITE_MAX_IMAGE_SIZE || 5242880; // 5MB

export const validateImage = (file) => {
  const errors = [];

  // 파일 선택 여부 확인
  if (!file) {
    return { valid: false, error: '이미지를 선택해주세요' };
  }

  // 파일 형식 확인
  if (!ALLOWED_FORMATS.includes(file.type)) {
    errors.push('JPG, PNG, WebP 형식만 지원합니다');
  }

  // 파일 크기 확인
  if (file.size > MAX_IMAGE_SIZE) {
    const maxSizeMB = Math.round(MAX_IMAGE_SIZE / 1024 / 1024);
    errors.push(`${maxSizeMB}MB 이하의 파일을 선택해주세요`);
  }

  if (errors.length > 0) {
    return { valid: false, error: errors[0] };
  }

  return { valid: true };
};

export const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      // Remove data:image/...;base64, prefix and return only base64 string
      const base64 = reader.result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
  });
};

export const getImagePreview = (file) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      resolve(e.target.result);
    };
    reader.readAsDataURL(file);
  });
};
