// ============================================================
//  SERVIDOR PROXY — RobloxAI Coding Assistant (Gemini)
//  Requisitos: Node.js 18+
//  Instalar dependencias: npm install express cors
//  Ejecutar: node server.js
// ============================================================

const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 3000;

// ⚠️ PON AQUÍ TU API KEY DE GOOGLE GEMINI
const GEMINI_API_KEY = "AIzaSyAtsJD_RNhFZLH4O64yERzko4wI6imJg2k";

const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;

const SYSTEM_PROMPT = `Eres un experto en desarrollo de juegos en Roblox con Lua y Luau.
Tu misión es ayudar al desarrollador con código limpio, funcional y bien comentado.

REGLAS:
- Responde SIEMPRE en español
- Si das código, que sea código Lua/Luau listo para Roblox Studio
- Explica brevemente qué hace el código
- Si hay un error, explica la causa y da la corrección
- Sé conciso pero completo
- Usa buenas prácticas de Roblox (RemoteEvents, BindableEvents, CollectionService, etc.)`;

app.use(cors());
app.use(express.json());

app.post("/ask", async (req, res) => {
  const { question, context } = req.body;

  if (!question) {
    return res.status(400).json({ error: "Falta el campo 'question'" });
  }

  const userMessage = context
    ? `CONTEXTO DEL SCRIPT ACTUAL:\n\`\`\`lua\n${context}\n\`\`\`\n\nPREGUNTA: ${question}`
    : question;

  try {
    const response = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: SYSTEM_PROMPT }]
        },
        contents: [
          { role: "user", parts: [{ text: userMessage }] }
        ],
        generationConfig: {
          maxOutputTokens: 1500,
          temperature: 0.7,
        }
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      console.error("Error Gemini:", err);
      return res.status(500).json({ error: "Error en la API de Gemini", detail: err });
    }

    const data = await response.json();
    const answer = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "Sin respuesta";
    res.json({ answer });

  } catch (err) {
    console.error("Error interno:", err);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

app.get("/ping", (_, res) => res.send("OK"));

app.listen(PORT, () => {
  console.log(`\n✅ RobloxAI Proxy corriendo en http://localhost:${PORT}`);
  console.log(`   Endpoint: POST http://localhost:${PORT}/ask`);
  console.log(`   Pulsa Ctrl+C para detener\n`);
});
