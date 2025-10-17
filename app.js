// app.js (Updated for OpenAI AI Generation)

// Static fallback questions (same as before)
const fallbackQuestions = [
    // ... (your original 10 questions here)
    {
        question: "What number comes next in the sequence: 2, 4, 8, 16, ?",
        options: ["20", "24", "32", "64"],
        correct: 2
    },
    // Add the rest...
];

let questions = []; // Will be populated dynamically
let currentScreen = 'dashboard';
let currentQuestion = 0;
let userAnswers = [];
let isGenerating = false;

// OpenAI Config - REPLACE WITH YOUR KEY
const OPENAI_API_KEY = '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'; // Get from platform.openai.com
const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';

// DOM elements (same as before)
const screens = document.querySelectorAll('.screen');
const nextBtn = document.getElementById('next-question');
const testContent = document.getElementById('test-content');
const testProgressEl = document.getElementById('test-progress');
const testEnd = document.getElementById('test-end');
const scoreDisplay = document.getElementById('score-display');

// Screen management (same as before)
function showScreen(screenName) {
    screens.forEach(s => s.classList.remove('active'));
    const targetScreen = document.getElementById(`${screenName}-screen`);
    if (targetScreen) {
        targetScreen.classList.add('active');
    }
    currentScreen = screenName;
    if (screenName === 'test') startTest();
}

// Navigation (same)
document.querySelectorAll('[data-screen]').forEach(btn => {
    btn.addEventListener('click', (e) => {
        showScreen(e.target.dataset.screen);
    });
});

// Generate questions via OpenAI
async function generateQuestions(numQuestions = 10) {
  if (isGenerating) return;
  isGenerating = true;

  try {
    const response = await fetch("http://localhost:3000/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ numQuestions }),
    });

    if (!response.ok) throw new Error("Backend error");

    const data = await response.json();
    questions = data.map(q => ({
      question: q.question,
      options: q.options,
      correct: q.correct
    }));

    if (questions.length < numQuestions) {
      console.warn("Partial generation, using fallback");
      questions = [...questions, ...fallbackQuestions.slice(0, numQuestions - questions.length)];
    }
  } catch (error) {
    console.error("AI generation failed:", error);
    alert("Could not load AI questions. Using sample ones instead.");
    questions = fallbackQuestions;
  }

  isGenerating = false;
}


// Test functions (updated to use dynamic questions)
async function startTest() {
    await generateQuestions(); // Fetch fresh questions
    currentQuestion = 0;
    userAnswers = [];
    showQuestion();
}

function showQuestion() {
    if (currentQuestion >= questions.length) {
        endTest();
        return;
    }

    const q = questions[currentQuestion];
    testContent.innerHTML = `
        <h3>Question ${currentQuestion + 1}/${questions.length}</h3>
        <p>${q.question}</p>
        <div id="options"></div>
    `;

    const optionsDiv = document.getElementById('options');
    q.options.forEach((opt, idx) => {
        const div = document.createElement('div');
        div.classList.add('option');
        div.textContent = opt;
        div.addEventListener('click', () => {
            optionsDiv.querySelectorAll('.option').forEach(o => o.classList.remove('selected'));
            div.classList.add('selected');
            userAnswers[currentQuestion] = idx;
        });
        optionsDiv.appendChild(div);
    });

    // Progress bar (same)
    const progressPercent = ((currentQuestion / questions.length) * 100);
    const progressBar = testProgressEl.querySelector('.progress-bar');
    if (progressBar) {
        progressBar.style.width = `${progressPercent}%`;
    }

    nextBtn.style.display = 'block';
    testEnd.style.display = 'none';
}

nextBtn.addEventListener('click', () => {
    if (userAnswers[currentQuestion] === undefined) {
        alert('Please select an answer!');
        return;
    }
    currentQuestion++;
    showQuestion();
});

function endTest() {
    const correct = userAnswers.filter((ans, idx) => ans === questions[idx].correct).length;
    const percentage = (correct / questions.length) * 100;
    const iq = Math.round(70 + (percentage / 100) * 60); // Same estimation

    scoreDisplay.textContent = iq;
    testEnd.style.display = 'block';
    nextBtn.style.display = 'none';
}

// Progress bar setup (same)
document.addEventListener('DOMContentLoaded', () => {
    const progressContainer = document.getElementById('test-progress');
    if (progressContainer && !progressContainer.querySelector('.progress-bar')) {
        const bar = document.createElement('div');
        bar.classList.add('progress-bar');
        progressContainer.appendChild(bar);
    }
});