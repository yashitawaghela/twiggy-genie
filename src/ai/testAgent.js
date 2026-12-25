import "dotenv/config";
import { understandFoodRequest } from "./agent.js";

const result = await understandFoodRequest(
  "I want vegetarian food in Bengaluru under 300 rupees, without peanuts."
);

console.log("Extracted food preferences:");
console.log(result);