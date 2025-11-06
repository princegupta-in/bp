import { GoogleGenerativeAI } from "@google/generative-ai";
import BPReading from "../models/BPReading.js";
import MedicalRecord from "../models/MedicalRecord.js";
import User from "../models/User.js";
import 'dotenv/config';
import {
  generateFallbackResponse,
  generateContextualFallbackResponse
} from "./chatbotFallback.js";

// Initialize Gemini Client (Correct SDK)
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
if (!GEMINI_API_KEY) {
  console.warn("Warning: GEMINI_API_KEY not set. AI features will not work.");
}

const genAI = GEMINI_API_KEY ? new GoogleGenerativeAI(GEMINI_API_KEY) : null;


// Models
const REC_MODEL = process.env.GEMINI_REC_MODEL || "gemini-2.5-flash";
const CHAT_MODEL = process.env.GEMINI_CHAT_MODEL || "gemini-2.5-flash";
const DEMO_MODE = (process.env.DEMO_MODE || "").toLowerCase() === "true";

/* ====================== RECOMMENDATION ======================= */
export const generateRecommendation = async (patientId) => {
  try {
    const patient = await User.findById(patientId);
    if (!patient || patient.role !== "patient") throw new Error("Patient not found");

    // Get first 3 BP readings (most recent)
    const bpReadings = await BPReading.find({ patientId }).sort({ timestamp: -1 }).limit(3);
    if (bpReadings.length === 0) throw new Error("No BP data available");

    // Get medical history context
    const conditions = await MedicalRecord.find({ patientId, type: "condition", status: { $in: ["active", "ongoing"] } });
    const medications = await MedicalRecord.find({ patientId, type: "medication", status: { $in: ["active", "ongoing"] } });
    const allergies = await MedicalRecord.find({ patientId, type: "allergy" });

    // Build context
    const region = [patient.city, patient.state, patient.country].filter(Boolean).join(", ") || "Unknown";
    
    const context = {
      age: patient.age,
      gender: patient.gender,
      bpReadings: bpReadings.map(r => ({ systolic: r.systolic, diastolic: r.diastolic, heartRate: r.heartRate })),
      conditions: conditions.map(c => c.title),
      medications: medications.map(m => `${m.title} ${m.dosage || ""}`.trim()),
      allergies: allergies.map(a => a.title),
      region: region
    };

    // Build prompt for Gemini
    const prompt = `You are a medical AI assistant. Respond ONLY with a JSON object and nothing else.

Patient Context: ${JSON.stringify(context, null, 2)}

JSON RESPONSE FORMAT:
{
  "reasoning": "string",
  "lifestyleAdvice": "string (multiline advice)",
  "medications": [{ "name": "string", "dosage": "string", "frequency": "string", "cost": 0, "availability": "high", "sideEffects": ["string"] }],
  "confidence": 85,
  "region": "${context.region}"
}

Do NOT include any explanation outside JSON. Do NOT add markdown. Do NOT say 'Here is your JSON'. If unsure, return an empty array for medications.`;

    if (!genAI) {
      throw new Error("Gemini API key not configured");
    }

    const model = genAI.getGenerativeModel({ model: REC_MODEL });
    const result = await model.generateContent(prompt);
    const text = await result.response.text();
    
    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const jsonText = jsonMatch ? jsonMatch[0] : text;
    
    try {
      const parsed = JSON.parse(jsonText);
      
      // Ensure lifestyleAdvice is a string (not array)
      if (Array.isArray(parsed.lifestyleAdvice)) {
        parsed.lifestyleAdvice = parsed.lifestyleAdvice.join("\n\n");
      }
      
      // Ensure medications is an array
      if (!Array.isArray(parsed.medications)) {
        parsed.medications = [];
      }
      
      return parsed;
    } catch (parseError) {
      console.error("Failed to parse Gemini response:", parseError);
      console.error("Response text:", text);
      throw new Error("Invalid JSON response from AI");
    }

  } catch (error) {
    console.error("Gemini Recommendation Error:", error);
    throw new Error("Failed to generate recommendation");
  }
};

/* ====================== CHATBOT ======================= */
export const generateChatResponse = async (patientId, userMessage, conversationHistory = []) => {
  try {
    if (!genAI) {
      return generateFallbackResponse(userMessage);
    }

    // Convert conversation to Gemini format
    let history = conversationHistory.map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }]
    }));

    // ✅ Ensure first message is ALWAYS from a user
    if (history.length === 0 || history[0].role !== "user") {
      history.unshift({
        role: "user",
        parts: [{ text: "Hello" }] // neutral starter
      });
    }

    const model = genAI.getGenerativeModel({ model: CHAT_MODEL });

    // Start chat with history (excluding current message)
    const chat = model.startChat({ history });

    // Send current user message
    const result = await chat.sendMessage(userMessage);

    return result.response.text();

  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return generateFallbackResponse(userMessage);
  }
};


/* ====================== STATUS ======================= */
export const getAIStatus = () => ({
  provider: "gemini",
  recModel: REC_MODEL,
  chatModel: CHAT_MODEL,
  demoMode: DEMO_MODE,
  apiKeyConfigured: !!GEMINI_API_KEY
});

/* ====================== TEST & REINIT ======================= */
export const testOpenAI = async () => {
  // Note: This is for Gemini, but keeping function name for compatibility
  if (!genAI) {
    return { ok: false, error: "API key not configured" };
  }
  try {
    const model = genAI.getGenerativeModel({ model: CHAT_MODEL });
    const result = await model.generateContent("Say 'OK' if you can read this.");
    const text = result.response.text();
    return { ok: true, response: text };
  } catch (error) {
    return { ok: false, error: error.message };
  }
};

export const ensureOpenAIReady = async () => {
  // Note: This is for Gemini, but keeping function name for compatibility
  if (!genAI) {
    throw new Error("Gemini API key not configured");
  }
  return true;
};

export const resetOpenAI = async () => {
  // Note: This is for Gemini, but keeping function name for compatibility
  // In a real implementation, you might want to reinitialize the client
  return !!GEMINI_API_KEY;
};