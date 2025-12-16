import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getStyleAdvice = async (
  description: string,
  occasion: string
): Promise<string> => {
  try {
    const prompt = `
      أنت خبير في تصميم وخياطة الثياب الرجالية السعودية.
      قدم نصيحة مختصرة وجميلة للعميل لاختيار القماش والتفصيل المناسب (مثل نوع الياقة، الأكمام، نوع القماش: ياباني، كوري، قطن، سلك).
      
      صفات العميل الجسدية: ${description}
      المناسبة: ${occasion}
      
      الرد يجب أن يكون باللغة العربية، احترافي، ومختصر في 3 نقاط.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "عذراً، لا يمكنني تقديم نصيحة حالياً.";
  } catch (error) {
    console.error("AI Error:", error);
    return "حدث خطأ في الاتصال بمستشار الذكاء الاصطناعي.";
  }
};

export const getManagerInsights = async (ordersCount: number, revenue: number): Promise<string> => {
  try {
    const prompt = `
      بصفتك مستشار أعمال لمحل خياطة، قدم تحليل مختصر جداً (سطرين) للأداء الحالي:
      عدد الطلبات النشطة: ${ordersCount}
      الإيرادات الحالية: ${revenue} ريال سعودي.
      قدم نصيحة تحفيزية أو تشغيلية للمدير.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "لا توجد تحليلات متاحة.";
  } catch (error) {
    return "بيانات التحليل غير متوفرة.";
  }
}

export const analyzeBodyImage = async (imageDataUrl: string): Promise<any> => {
  try {
    const base64Data = imageDataUrl.split(',')[1];
    const mimeType = imageDataUrl.substring(imageDataUrl.indexOf(':') + 1, imageDataUrl.indexOf(';'));

    if (!base64Data || !mimeType) {
       return null;
    }

    const prompt = `
      قم بتحليل صورة العميل لأغراض تفصيل الثوب السعودي.
      1. قدر القياسات التقريبية (الطول، الكتف، الصدر، الخصر) بالإنش.
      2. حدد نوع الجسم (نحيف، رياضي، ممتلئ) بالعربية.
      3. حدد ميلان الكتف (مستقيم، مائل قليلاً، مائل جداً) بالعربية.
      4. قدم ملاحظات للخياط (مثل: يحتاج توسيع في الصدر، أو تقصير الكم) بالعربية.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          { inlineData: { mimeType: mimeType, data: base64Data } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            estimatedMeasurements: {
              type: Type.OBJECT,
              properties: {
                length: { type: Type.NUMBER },
                shoulder: { type: Type.NUMBER },
                chest: { type: Type.NUMBER },
                waist: { type: Type.NUMBER },
              }
            },
            tailoringNotes: { type: Type.STRING },
            bodyType: { type: Type.STRING },
            shoulderSlope: { type: Type.STRING },
          }
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch (error) {
    console.error("AI Image Analysis Error:", error);
    return null;
  }
};