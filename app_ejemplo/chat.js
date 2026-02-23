import { GoogleGenerativeAI } from "@google/generative-ai";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

// Inicializar Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash"
});

const fileName = "chat_history.json";

// Cargar historial asegurando que SIEMPRE sea un array
function loadHistory() {
  try {
    if (!fs.existsSync(fileName)) return [];

    const data = fs.readFileSync(fileName, "utf8");
    if (!data.trim()) return [];

    const parsed = JSON.parse(data);

    // 🔥 Validación extra
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

// Guardar historial
function saveHistory(history) {
  fs.writeFileSync(fileName, JSON.stringify(history, null, 2));
}

async function chat() {
  const history = loadHistory();
  const userPrompt = "Hola Gemini, me dices cuantos estados hay en colombia";

  console.log("Enviando mensaje a Gemini...");

  try {
    const chatSession = model.startChat({ history });

    const result = await chatSession.sendMessage(userPrompt);
    const text = result.response.text();

    console.log("Gemini dice:", text);

    // Guardar nueva interacción
    history.push({ role: "user", parts: [{ text: userPrompt }] });
    history.push({ role: "model", parts: [{ text }] });

    saveHistory(history);

  } catch (error) {
    console.error("Error en la API:", error.message);
  }
}

chat();