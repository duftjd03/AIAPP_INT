export default function AnalysisProgress() {
  return (
    <div className="analysis-progress">
      <div className="progress-content">
        <div className="loading-spinner">
          <div className="spinner-dot"></div>
          <div className="spinner-dot"></div>
          <div className="spinner-dot"></div>
        </div>
        <p className="progress-text">이미지를 분석 중입니다...</p>
        <p className="progress-hint">약 3-5초 소요됩니다</p>
      </div>
    </div>
  );
}
