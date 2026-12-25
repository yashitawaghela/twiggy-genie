import "dotenv/config";
import { generateAIResponse } from "./geminiProvider.js";

const reply = await generateAIResponse(
  "You are Twiggy Genie. Introduce yourself in one friendly sentence."
);

console.log("Gemini response:", reply);