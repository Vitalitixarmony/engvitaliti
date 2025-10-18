// === Дані слів ===
const words = [
  {
    word: "apple",
    transcr: "[ˈæpl]",
    translation: "яблуко",
    example: "I eat an apple every morning.",
    exampleTrans: "Я їм яблуко щоранку."
  },
  {
    word: "book",
    transcr: "[bʊk]",
    translation: "книга",
    example: "This book is very interesting.",
    exampleTrans: "Ця книга дуже цікава."
  },
  {
    word: "friend",
    transcr: "[frend]",
    translation: "друг",
    example: "My best friend lives in London.",
    exampleTrans: "Мій найкращий друг живе у Лондоні."
  },
  {
    word: "music",
    transcr: "[ˈmjuːzɪk]",
    translation: "музика",
    example: "She loves classical music.",
    exampleTrans: "Вона любить класичну музику."
  },
  {
    word: "travel",
    transcr: "[ˈtrævəl]",
    translation: "подорожувати",
    example: "I like to travel to new countries.",
    exampleTrans: "Мені подобається подорожувати до нових країн."
  }
];

// === Змінні для елементів ===
const wordText = document.getElementById("wordText");
const wordTranscr = document.getElementById("wordTranscr");
const wordTranslation = document.getElementById("wordTranslation");
const wordExample = document.getElementById("wordExample");
const wordExampleTrans = document.getElementById("wordExampleTrans");

const speakBtn = document.getElementById("speakBtn");
const testBtn = document.getElementById("testBtn");
const repeatBtn = document.getElementById("repeatBtn");
const showRepeats = document.getElementById("showRepeats");

const testArea = document.getElementById("testArea");
const questionsDiv = document.getElementById("questions");
const submitTest = document.getElementById("submitTest");
const cancelTest = document.getElementById("cancelTest");
const resultArea = document.getElementById("resultArea");

const statsBox = document.getElementById("statsBox");
const resetStats = document.getElementById("resetStats");
const repeatsList = document.getElementById("repeatsList");

// === Початкові дані ===
let currentWord = null;
let stats = JSON.parse(localStorage.getItem("stats")) || { correct: 0, total: 0 };
let repeats = JSON.parse(localStorage.getItem("repeats")) || [];

// === Показати випадкове слово ===
function newWord() {
  currentWord = words[Math.floor(Math.random() * words.length)];
  wordText.textContent = currentWord.word;
  wordTranscr.textContent = currentWord.transcr;
  wordTranslation.textContent = currentWord.translation;
  wordExample.textContent = currentWord.example;
  wordExampleTrans.textContent = currentWord.exampleTrans;
}
newWord();

// === Озвучення слова ===
speakBtn.onclick = () => {
  const utter = new SpeechSynthesisUtterance(currentWord.word);
  utter.lang = "en-US";
  speechSynthesis.speak(utter);
};

// === Тест ===
testBtn.onclick = () => {
  testArea.style.display = "block";
  questionsDiv.innerHTML = "";
  resultArea.textContent = "";

  // питання 1: переклад
  const q1 = document.createElement("div");
  q1.innerHTML = `
    <p><b>1.</b> Як перекладається слово "<b>${currentWord.word}</b>"?</p>
    <input type="text" id="ans1" placeholder="Введи переклад українською">
  `;
  questionsDiv.appendChild(q1);

  // питання 2: вибір
  const options = [currentWord.translation];
  while (options.length < 3) {
    const random = words[Math.floor(Math.random() * words.length)].translation;
    if (!options.includes(random)) options.push(random);
  }
  options.sort(() => Math.random() - 0.5);

  const q2 = document.createElement("div");
  q2.innerHTML = `
    <p><b>2.</b> Вибери правильний переклад:</p>
    ${options.map(o => `
      <label style="display:block;">
        <input type="radio" name="q2" value="${o}"> ${o}
      </label>`).join("")}
  `;
  questionsDiv.appendChild(q2);
};

// === Перевірити тест ===
submitTest.onclick = () => {
  const ans1 = document.getElementById("ans1").value.trim().toLowerCase();
  const ans2 = document.querySelector('input[name="q2"]:checked')?.value;

  let score = 0;
  if (ans1 === currentWord.translation.toLowerCase()) score++;
  if (ans2 === currentWord.translation) score++;

  stats.total++;
  if (score === 2) stats.correct++;

  localStorage.setItem("stats", JSON.stringify(stats));
  updateStats();

  resultArea.innerHTML = score === 2
    ? `<p style="color:green;">✅ Молодець! Усе правильно.</p>`
    : `<p style="color:red;">❌ Є помилки. Спробуй ще.</p>`;

  testArea.style.display = "none";
  newWord();
};

// === Скасувати тест ===
cancelTest.onclick = () => testArea.style.display = "none";

// === Додати в повторення ===
repeatBtn.onclick = () => {
  if (!repeats.find(w => w.word === currentWord.word)) {
    repeats.push(currentWord);
    localStorage.setItem("repeats", JSON.stringify(repeats));
    alert("✅ Додано до повторення!");
  } else {
    alert("⚠️ Це слово вже є у списку повторення.");
  }
};

// === Показати список повторень ===
showRepeats.onclick = () => {
  if (repeats.length === 0) {
    repeatsList.innerHTML = "<p>Немає слів для повторення.</p>";
    return;
  }
  repeatsList.innerHTML = `
    <h4>🔁 Слова для повторення:</h4>
    <ul>${repeats.map(w => `<li>${w.word} — ${w.translation}</li>`).join("")}</ul>
  `;
};

// === Скинути статистику ===
resetStats.onclick = () => {
  if (confirm("Скинути статистику?")) {
    stats = { correct: 0, total: 0 };
    repeats = [];
    localStorage.removeItem("stats");
    localStorage.removeItem("repeats");
    updateStats();
    repeatsList.innerHTML = "";
  }
};

// === Оновити статистику ===
function updateStats() {
  const percent = stats.total > 0 ? ((stats.correct / stats.total) * 100).toFixed(1) : 0;
  statsBox.innerHTML = `
    <p>Всього тестів: <b>${stats.total}</b></p>
    <p>Правильних: <b>${stats.correct}</b></p>
    <p>Успішність: <b>${percent}%</b></p>
  `;
}
updateStats();
