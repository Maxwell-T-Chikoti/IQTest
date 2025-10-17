// server.js
import express from "express";
import fetch from "node-fetch";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

// 🔐 Add your actual OpenAI key here (DO NOT put it in app.js)
import dotenv from "dotenv";
dotenv.config();

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

app.post("/generate", async (req, res) => {
  const { numQuestions = 10 } = req.body;

  const prompt = `Generate ${numQuestions} unique IQ-style test questions. 
Mix types: number sequences, word analogies, logic puzzles, and odd-one-out.
Each question should have exactly 4 multiple-choice options (A-D) with one correct answer.
Output ONLY a valid JSON array of objects like:
[{"question": "Text?", "options": ["A. opt1", "B. opt2", "C. opt3", "D. opt4"], "correct": 2}]`;

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 700,
        temperature: 0.7,
      }),
    });

    const data = await response.json();

    if (!data.choices) {
      console.log(data);
      return res.status(500).json({ error: "Failed to generate" });
    }

    const content = data.choices[0].message.content.trim();
    const jsonMatch = content.match(/\[.*\]/s);
    const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : [];

    res.json(parsed);
  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

app.listen(3000, () => console.log("✅ Backend running on http://localhost:3000"));
