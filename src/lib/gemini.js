import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(API_KEY);

export const analyzePITRImage = async (base64Image) => {
  if (!API_KEY || API_KEY === "여기에_API_키를_붙여넣으세요") {
    throw new Error("Gemini API 키가 설정되지 않았습니다. .env.local 파일을 확인해주세요.");
  }
  
  const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

  const prompt = `
  당신은 따뜻하고 다정한 초등학교 선생님이자 전문 심리 상담가입니다. 
  다음은 내담자가 그린 '빗속의 사람(Person in the Rain, PITR)' 그림입니다. 

  이 그림을 바탕으로 [현재 심리 해석]과 [앞으로의 발전 방향]을 하나의 글로 작성해주세요.
  
  [분석 및 작성 가이드]
  1. 내용의 깊이는 유지하되, 초등학교 고학년 학생이 혼자 읽어도 완벽하게 이해할 수 있을 만큼 쉬운 단어와 친절한 말투를 사용하세요.
  2. 내용 구성:
     - <h3>네 마음속 날씨는 어떨까? (그림 해석)</h3>
     - (비의 양, 우산, 웅덩이, 표정 등을 종합하여 현재 스트레스와 대처 능력을 설명하는 내용)
     - <h3>앞으로 이렇게 해보면 어떨까? (발전 방향)</h3>
     - (일상에서 쉽게 실천할 수 있는 구체적이고 따뜻한 조언 2가지)
  3. 절대 규칙: 마크다운 기호(###, **, * 등)를 절대 사용하지 마세요! 오직 <h3>, <strong>, <p>, <ul>, <li> 와 같은 기본 HTML 태그만 사용하여 구조화하세요. 
  4. 강조하고 싶은 중요한 문장이나 단어는 <strong> 태그로 감싸주세요.
  5. 분량은 너무 장황하지 않게, 모바일 화면에서 한눈에 들어올 정도로 간결하지만 핵심을 담아주세요.
  `;

  // Data URL에서 Base64 데이터와 MimeType 추출
  const mimeType = base64Image.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,/)[1];
  const base64Data = base64Image.split(",")[1];

  const imageParts = [
    {
      inlineData: {
        data: base64Data,
        mimeType: mimeType,
      },
    },
  ];

  try {
    const result = await model.generateContent([prompt, ...imageParts]);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini API Error (Analyze):", error);
    throw new Error(`이미지 분석 중 오류가 발생했습니다. (상세 에러: ${error.message})`);
  }
};
