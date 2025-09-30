import { GoogleGenAI, GenerateContentResponse, Type } from '@google/genai';
import { WorksheetData } from '../types';

const worksheetSchema = {
    type: Type.OBJECT,
    properties: {
        title: {
            type: Type.STRING,
            description: 'A short, engaging title for the worksheet, based on the content.',
        },
        sections: {
            type: Type.ARRAY,
            description: 'An array of content sections that make up the worksheet.',
            items: {
                type: Type.OBJECT,
                properties: {
                    type: {
                        type: Type.STRING,
                        description: 'The type of content block. Can be "heading", "paragraph", "question_list", or "fill_in_the_blanks".',
                    },
                    title: {
                        type: Type.STRING,
                        description: 'An optional title for this section (e.g., "Questions", "Vocabulary").',
                    },
                    content: {
                        type: Type.ARRAY,
                        description: 'An array of strings. For "paragraph", it has one item. For "question_list", each item is a question. For "fill_in_the_blanks", each item is a sentence with "___" for the blank.',
                        items: {
                            type: Type.STRING,
                        },
                    },
                },
                required: ['type', 'content'],
            },
        },
    },
    required: ['title', 'sections'],
};

export async function generateWorksheetFromText(
    text: string,
    audience: string
): Promise<WorksheetData> {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set");
    }

    // FIX: Initialized GoogleGenAI directly instead of from the window object.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const prompt = `
    Target Audience: ${audience}
    Text Content:
    ---
    ${text}
    ---
    Based on the text and target audience, structure this content into a worksheet. Create a concise and engaging title. Break the content into logical sections like headings, paragraphs, question lists, or fill-in-the-blanks exercises.
    `;

    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: worksheetSchema,
            },
        });

        const jsonText = response.text.trim();
        const parsedData = JSON.parse(jsonText);
        
        // Basic validation
        if (parsedData.title && Array.isArray(parsedData.sections)) {
            return parsedData as WorksheetData;
        } else {
            throw new Error("Generated JSON does not match the expected format.");
        }

    } catch (error) {
        console.error("Error generating worksheet with Gemini:", error);
        throw new Error("Failed to generate worksheet. Please check the content and try again.");
    }
}
