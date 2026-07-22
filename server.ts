import express from "express";
import path from "path";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const PORT = 3000;

async function startServer() {
 const app = express();

 app.use(cors({
   origin: "*",
   methods: ["GET", "POST", "OPTIONS"],
   allowedHeaders: ["Content-Type", "Authorization"]
 }));

 app.use(express.json());

  let aiClient: GoogleGenAI | null = null;

  // Lazy initializer to avoid app crash on startup if API keys aren't set up yet
  function getGeminiClient(): GoogleGenAI {
    if (!aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY environment variable is required. Please set it in the Secrets panel in AI Studio.");
      }
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          }
        }
      });
    }
    return aiClient;
  }

  // API endpoint for chatbot communication
  app.post("F/api/chat", async (req, res) => {
    try {
      const { messages, systemInstruction } = req.body;

      if (!messages || !Array.isArray(messages)) {
        res.status(400).json({ error: "Invalid request payload. 'messages' array is required." });
        return;
      }

      const client = getGeminiClient();

      // Transform messages into structure expected by the GoogleGenAI client
      const contents = messages.map((msg: any) => {
        const role = msg.role === "assistant" ? "model" : "user";
        return {
          role,
          parts: [{ text: msg.text || "" }]
        };
      });

      // Invoke gemini-3.5-flash with proper safety configuration and optional system instruction
      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents,
        config: {
          systemInstruction: systemInstruction || "You are a helpful and wise AI chatbot assistant.",
          temperature: 0.7,
        }
      });

      res.json({
        text: response.text || "No response generated.",
      });
    } catch (error: any) {
      console.error("Gemini API server side error:", error);
      res.status(500).json({
        error: error.message || "An unexpected error occurred while processing your request with Gemini."
      });
    }
  });

  // Serve static assets or configure Vite development middlewares
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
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
    console.log(`Server running on host 0.0.0.0, port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Fatal startup error in server.ts:", err);
});
