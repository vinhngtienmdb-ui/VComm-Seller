import { GoogleGenAI } from "@google/genai";

let aiInstance: any = null;

export const getGemini = () => {
    if (!aiInstance) {
        if (!process.env.GEMINI_API_KEY) {
            console.warn("GEMINI_API_KEY is not set.");
            return null;
        }
        aiInstance = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }
    return aiInstance;
};

export const generateShoppingAdvice = async (userPrompt: string, history: any[] = []) => {
    const ai = getGemini();
    if (!ai) return "Xin lỗi, hiện tại tôi không thể kết nối với dịch vụ AI. Vui lòng thử lại sau.";

    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: [
                ...history,
                { role: "user", parts: [{ text: userPrompt }] }
            ],
            config: {
                systemInstruction: `Bạn là VComm AI Assistant, một chuyên gia mua sắm thông minh tại ứng dụng VComm.
                Nhiệm vụ của bạn là giúp người dùng tìm kiếm sản phẩm, giải thích về tính năng "Mua Chung" (giảm giá khi mua nhiều người) và "Flash Sale".
                Hãy trả lời ngắn gọn, thân thiện bằng tiếng Việt.
                Nếu người dùng hỏi về sản phẩm, hãy gợi ý họ tìm kiếm trên thanh search hoặc xem các danh mục.
                Màu sắc chủ đạo của app là cam Shopee (#ee4d2d).`,
                temperature: 0.7,
            },
        });

        return response.text;
    } catch (error) {
        console.error("Gemini Error:", error);
        return "Ơ kìa, có chút lỗi kỹ thuật khi tôi đang suy nghĩ. Bạn thử hỏi lại nhé!";
    }
};
