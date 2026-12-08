import { useState } from 'react';
import { getProfile } from '../utils/storageManager';

export default function UserProfile({ onEdit, onViewRecipes, onLogout }) {
  const profile = getProfile();

  const getDifficultyEmoji = (level) => {
    switch(level) {
      case '초급': return '⭐';
      case '중급': return '⭐⭐';
      case '고급': return '⭐⭐⭐';
      default: return '⭐⭐';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ko-KR');
  };

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h1>👤 내 프로필</h1>
      </div>

      <div className="profile-content">
        {/* 기본 정보 */}
        <div className="profile-section">
          <h2>기본 정보</h2>
          <div className="profile-info">
            <div className="info-row">
              <span className="info-label">사용자명</span>
              <span className="info-value">{profile.username}</span>
            </div>
            <div className="info-row">
              <span className="info-label">이메일</span>
              <span className="info-value">{profile.email || '미설정'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">가입일</span>
              <span className="info-value">{formatDate(profile.createdAt)}</span>
            </div>
          </div>
          <button className="btn-edit-profile" onClick={onEdit}>
            ✏️ 프로필 편집
          </button>
        </div>

        {/* 요리 선호도 */}
        <div className="profile-section">
          <h2>요리 선호도</h2>
          <div className="profile-info">
            <div className="info-row">
              <span className="info-label">요리 수준</span>
              <span className="info-value">
                {getDifficultyEmoji(profile.preferences.cookingLevel)} {profile.preferences.cookingLevel}
              </span>
            </div>
            <div className="info-row">
              <span className="info-label">식단 타입</span>
              <span className="info-value">{profile.preferences.dietType}</span>
            </div>
            {profile.preferences.favoriteCategories.length > 0 && (
              <div className="info-row">
                <span className="info-label">선호 요리</span>
                <span className="info-value">
                  {profile.preferences.favoriteCategories.join(', ')}
                </span>
              </div>
            )}
            {profile.preferences.allergies && (
              <div className="info-row">
                <span className="info-label">알레르기</span>
                <span className="info-value">{profile.preferences.allergies}</span>
              </div>
            )}
          </div>
        </div>

        {/* 통계 */}
        <div className="profile-section">
          <h2>요리 통계</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-number">{profile.stats.totalRecipesSaved}</div>
              <div className="stat-label">저장한 레시피</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{profile.stats.totalCookings}</div>
              <div className="stat-label">요리한 횟수</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{profile.stats.favoriteRecipes}</div>
              <div className="stat-label">즐겨찾기</div>
            </div>
          </div>
        </div>

        {/* 액션 */}
        <div className="profile-actions">
          <button className="btn-primary" onClick={onViewRecipes}>
            📚 저장한 레시피 보기
          </button>
          <button className="btn-secondary" onClick={onLogout}>
            🚪 로그아웃
          </button>
        </div>
      </div>
    </div>
  );
}
