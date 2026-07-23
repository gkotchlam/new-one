import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// Set up body parsers to support large payloads (for base64 images)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Lazy initializer for Gemini
let aiInstance: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing. Please add it via the Settings menu.");
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// API endpoint to parse VIN code using Gemini
app.post("/api/gemini/parse-vin", async (req, res) => {
  try {
    const { vin } = req.body;
    if (!vin || typeof vin !== "string") {
      res.status(400).json({ error: "VIN is required and must be a string." });
      return;
    }

    const ai = getGemini();
    const prompt = `Decode and extract car specifications from this VIN code: "${vin}".
If the VIN is a mockup or unrecognized, generate realistic car details for that brand or a standard premium brand like BMW or Toyota.
Provide the output strictly in the requested JSON format containing: brand, model, year (as string), engine (e.g., '3.0L Turbo', '1.8L Hybrid', etc.).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            brand: { type: Type.STRING, description: "Car make/brand, e.g. BMW, Toyota, Mercedes-Benz" },
            model: { type: Type.STRING, description: "Car model, e.g. 5 Series, Prius, C-Class" },
            year: { type: Type.STRING, description: "Manufacturing year, e.g. 2012, 2018" },
            engine: { type: Type.STRING, description: "Engine displacement or hybrid information, e.g. 2.0L EcoBoost, 1.8L Hybrid" }
          },
          required: ["brand", "model", "year", "engine"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from Gemini.");
    }

    res.json(JSON.parse(resultText.trim()));
  } catch (err: any) {
    console.error("Error in parse-vin:", err);
    res.status(500).json({ error: err.message || "Failed to parse VIN code" });
  }
});

// API endpoint to identify part from image using Gemini
app.post("/api/gemini/identify-part", async (req, res) => {
  try {
    const { imageBase64, userPrompt } = req.body;
    if (!imageBase64) {
      res.status(400).json({ error: "imageBase64 is required." });
      return;
    }

    // Clean up base64 prefix if exists (e.g. data:image/png;base64,...)
    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");

    const ai = getGemini();
    const imagePart = {
      inlineData: {
        mimeType: "image/jpeg",
        data: cleanBase64,
      },
    };

    const textPart = {
      text: `Analyze this image of a car spare part.
${userPrompt ? `The user describes it as: "${userPrompt}".` : ""}
Identify the exact automotive part, determine its standard category, and suggest tags.
Provide the response strictly as a JSON object with:
- partName (In Georgian, translated correctly, e.g. 'წინა ბამპერი', 'სამუხრუჭე ხუნდები')
- category (Choose one of: 'ძრავის ჯგუფი', 'სავალი ნაწილები', 'ოპტიკა / განათება', 'კუზაო / ექსტერიერი', 'ელექტროობა', 'სამუხრუჭე სისტემა')
- englishPartName (English translation of the part name)
- tags (array of keywords in Georgian and English)`
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            partName: { type: Type.STRING },
            category: { type: Type.STRING },
            englishPartName: { type: Type.STRING },
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["partName", "category", "englishPartName", "tags"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from Gemini.");
    }

    res.json(JSON.parse(resultText.trim()));
  } catch (err: any) {
    console.error("Error in identify-part:", err);
    res.status(500).json({ error: err.message || "Failed to identify spare part" });
  }
});

// API endpoint to translate and list parts description globally (Export)
app.post("/api/gemini/translate-part", async (req, res) => {
  try {
    const { partName, description } = req.body;
    if (!partName) {
      res.status(400).json({ error: "partName is required." });
      return;
    }

    const ai = getGemini();
    const prompt = `Translate this auto part listing into English and Russian for global marketplaces (eBay, Amazon, etc.).
Part Name: "${partName}"
Description: "${description || 'No description provided.'}"

Provide the response strictly as a JSON object with:
- partNameEn (English translation of part name)
- partNameRu (Russian translation of part name)
- descriptionEn (English translation of description)
- descriptionRu (Russian translation of description)
- globalMarketsTags (array of English tags suitable for eBay/Amazon searches, e.g., ["BMW E60 Parts", "OEM Xenon Headlight"])`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            partNameEn: { type: Type.STRING },
            partNameRu: { type: Type.STRING },
            descriptionEn: { type: Type.STRING },
            descriptionRu: { type: Type.STRING },
            globalMarketsTags: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["partNameEn", "partNameRu", "descriptionEn", "descriptionRu", "globalMarketsTags"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from Gemini.");
    }

    res.json(JSON.parse(resultText.trim()));
  } catch (err: any) {
    console.error("Error in translate-part:", err);
    res.status(500).json({ error: err.message || "Failed to translate listing" });
  }
});

// API endpoint for Gemini AI Auto Mechanic (PARTNERI AI) Diagnostics
app.post("/api/gemini/ai-mechanic", async (req, res) => {
  try {
    const { userQuery, carInfo } = req.body;
    if (!userQuery) {
      res.status(400).json({ error: "userQuery is required." });
      return;
    }

    const ai = getGemini();
    const prompt = `You are "PARTNERI AI" (პარტნიორი AI), a master automotive mechanic and spare parts expert specialized in Georgian market cars (Toyota Prius, BMW, Mercedes, Honda, Lexus, Hyundai, etc.).
User question/problem: "${userQuery}"
${carInfo ? `Car details: ${carInfo.brand || ''} ${carInfo.model || ''} ${carInfo.year || ''} VIN: ${carInfo.vin || ''}` : ''}

Provide diagnostic guidance in Georgian language. Explain likely causes, check steps, error code interpretations (if mentioned), and suggest 1 to 3 specific auto parts that might need replacement with likely OEM part codes if applicable.

Return strictly JSON with:
- diagnosticMessage (Detailed, clear explanation in Georgian with bullet points or steps)
- suggestedParts (Array of objects, each with: partName in Georgian, oemCode string, category string, description string)`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            diagnosticMessage: { type: Type.STRING },
            suggestedParts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  partName: { type: Type.STRING },
                  oemCode: { type: Type.STRING },
                  category: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["partName", "oemCode", "category", "description"]
              }
            }
          },
          required: ["diagnosticMessage", "suggestedParts"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from Gemini.");
    }

    res.json(JSON.parse(resultText.trim()));
  } catch (err: any) {
    console.error("Error in ai-mechanic:", err);
    res.status(500).json({ error: err.message || "Failed to analyze car issue" });
  }
});

// Configure Vite middleware or static serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT} in ${process.env.NODE_ENV || "development"} mode`);
  });
}

startServer();
