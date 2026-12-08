import { useState, useRef } from 'react';
import { validateImage, getImagePreview } from '../utils/imageValidator';

export default function ImageUpload({ onImageSelect, onError }) {
  const [preview, setPreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleImageChange = async (file) => {
    // Validate image
    const validation = validateImage(file);
    if (!validation.valid) {
      onError(validation.error);
      return;
    }

    // Get preview
    const previewUrl = await getImagePreview(file);
    setPreview(previewUrl);
    setSelectedFile(file);
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleImageChange(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleImageChange(file);
    }
  };

  const handleAnalyzeClick = () => {
    if (selectedFile) {
      onImageSelect(selectedFile);
    }
  };

  const handleRetake = () => {
    setPreview(null);
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="image-upload-container">
      <h2>🧊 냉장고 사진 분석</h2>

      {!preview ? (
        <div
          className={`upload-area ${isDragging ? 'dragging' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="upload-content">
            <div className="upload-icon">🖼️</div>
            <p className="upload-text">이미지를 여기에 드래그하거나</p>
            <p className="upload-text">클릭하여 선택해주세요</p>
            <p className="upload-hint">JPG, PNG, WebP (최대 5MB)</p>
          </div>
          <button
            type="button"
            className="upload-button"
            onClick={() => fileInputRef.current?.click()}
          >
            이미지 선택하기
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileInputChange}
            style={{ display: 'none' }}
          />
        </div>
      ) : (
        <div className="preview-container">
          <div className="preview-info">
            <p className="preview-status">✓ 파일 선택됨: {selectedFile.name}</p>
            <p className="preview-size">
              ({(selectedFile.size / 1024).toFixed(2)} KB)
            </p>
          </div>

          <div className="preview-image-wrapper">
            <img
              src={preview}
              alt="Preview"
              className="preview-image"
            />
          </div>

          <div className="preview-actions">
            <button
              type="button"
              className="analyze-button"
              onClick={handleAnalyzeClick}
            >
              🔍 이미지 분석 시작
            </button>
            <button
              type="button"
              className="retake-button"
              onClick={handleRetake}
            >
              📷 재촬영
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
