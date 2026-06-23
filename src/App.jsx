import { useState, useRef } from 'react';
import { UploadCloud, Umbrella, Sparkles, Loader2, RefreshCcw } from 'lucide-react';
import { analyzePITRImage } from './lib/gemini';
import './App.css'; // Will be removed, we use index.css

function App() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const [analysisResult, setAnalysisResult] = useState('');
  
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false);
  const [error, setError] = useState('');

  const fileInputRef = useRef(null);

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
    if (file && file.type.startsWith('image/')) {
      handleFile(file);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleFile = (file) => {
    setError('');
    setImage(file);
    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result);
      setAnalysisResult('');
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!preview) return;
    
    setIsLoadingAnalysis(true);
    setError('');
    
    try {
      const result = await analyzePITRImage(preview);
      setAnalysisResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoadingAnalysis(false);
    }
  };

  const resetAll = () => {
    setImage(null);
    setPreview(null);
    setAnalysisResult('');
    setError('');
  };

  // HTML 태그 정리를 위한 아주 간단한 유틸리티 (필요시 사용)
  const cleanHTML = (html) => {
    // 혹시라도 AI가 마크다운 코드블럭(```html)을 씌워서 보냈다면 제거
    let clean = html.replace(/```html/g, '').replace(/```/g, '');
    return clean;
  };

  return (
    <div className="card">
      <h1><Umbrella className="inline-block mr-2 text-[#7DA2A9]" size={28} style={{verticalAlign: 'bottom'}} />빗속의 사람 (PITR) 검사</h1>
      <p className="subtitle">
        직접 그린 '비 오는 날의 사람' 그림을 업로드해주세요.<br/>
        AI가 그림에 담긴 당신의 마음을 부드럽게 읽어드립니다.
      </p>

      {error && (
        <div style={{ color: '#D8000C', backgroundColor: '#FFD2D2', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem' }}>
          {error}
        </div>
      )}

      {!preview ? (
        <div 
          className={`upload-area ${isDragging ? 'dragging' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current.click()}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            accept="image/*" 
          />
          <UploadCloud className="upload-icon mx-auto" size={48} />
          <p>그림 파일을 이곳으로 드래그하거나<br/><strong>클릭해서 업로드</strong>해주세요.</p>
        </div>
      ) : (
        <div>
          {!analysisResult && (
            <>
              <img src={preview} alt="업로드된 그림 미리보기" className="image-preview" />
              <button 
                className="btn" 
                onClick={handleAnalyze}
                disabled={isLoadingAnalysis}
              >
                {isLoadingAnalysis ? (
                  <><Loader2 className="spinner" size={20} /> 당신의 마음을 읽고 있어요...</>
                ) : (
                  <><Sparkles size={20} /> 분석 시작하기</>
                )}
              </button>
              <button 
                className="btn btn-secondary" 
                style={{ marginTop: '10px' }}
                onClick={resetAll}
                disabled={isLoadingAnalysis}
              >
                다른 그림 업로드
              </button>
            </>
          )}

          {analysisResult && (
            <div className="result-section">
              <div 
                className="result-html"
                dangerouslySetInnerHTML={{ __html: cleanHTML(analysisResult) }} 
              />
              
              <button 
                className="btn btn-secondary" 
                style={{ marginTop: '40px' }}
                onClick={resetAll}
              >
                <RefreshCcw size={18} /> 처음으로 돌아가기
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
