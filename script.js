const POSITIONS = [
  { key: "past", label: "过去 / 准备", tagClass: "past" },
  { key: "present", label: "当下 / 状态", tagClass: "present" },
  { key: "outcome", label: "结果 / 走向", tagClass: "outcome" }
];

const FAN_COUNT = 15; // 视觉上铺开的牌数（卡牌放大后减少数量避免过挤）

const shuffleBtn = document.getElementById("shuffleBtn");
const resetBtn = document.getElementById("resetBtn");
const topicInput = document.getElementById("topic");
const stageEl = document.getElementById("stage");
const fanEl = document.getElementById("fan");
const positionPromptEl = document.getElementById("positionPrompt");
const resultEl = document.getElementById("result");
const revealedCardsEl = document.getElementById("revealedCards");
const topicEchoEl = document.getElementById("topicEcho");
const backgroundInput = document.getElementById("background");
const aiBtn = document.getElementById("aiBtn");
const aiResultEl = document.getElementById("aiResult");
const aiErrorEl = document.getElementById("aiError");
const bgStarsEl = document.getElementById("bgStars");

// ---- 生成背景星星 ----
function renderStars() {
  if (!bgStarsEl || bgStarsEl.childElementCount > 0) return;
  const n = 60;
  for (let i = 0; i < n; i++) {
    const s = document.createElement("div");
    s.className = "star";
    s.style.left = `${Math.random() * 100}%`;
    s.style.top = `${Math.random() * 100}%`;
    s.style.animationDelay = `${(Math.random() * 3.5).toFixed(2)}s`;
    s.style.animationDuration = `${(2.5 + Math.random() * 3).toFixed(2)}s`;
    bgStarsEl.appendChild(s);
  }
}
renderStars();

let currentDeck = [];      // 本轮洗好的、分配给扇形牌的真实牌数据
let pickIndex = 0;         // 当前该抽第几张（0/1/2）
let picks = [];            // 已抽出的三张牌结果

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---- 音效：用 Web Audio 生成的三种音调，不依赖外部音频文件 ----
let audioCtx = null;
function getAudioCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function playChime(freq) {
  try {
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.9);
  } catch (e) {
    // 静默失败，不影响主流程
  }
}

const CHIME_FREQ = { past: 330, present: 440, outcome: 587 };

function updatePrompt() {
  if (pickIndex >= POSITIONS.length) {
    positionPromptEl.innerHTML = `三张牌已抽出`;
    return;
  }
  const pos = POSITIONS[pickIndex];
  positionPromptEl.innerHTML = `<span class="tag ${pos.tagClass}">第 ${pickIndex + 1} 张</span>请抽一张代表「${pos.label}」的牌`;
}

function renderFan() {
  fanEl.innerHTML = "";
  const n = FAN_COUNT;
  const spread = 120; // 总角度范围
  const startAngle = -spread / 2;

  for (let i = 0; i < n; i++) {
    const angle = startAngle + (spread / (n - 1)) * i;
    const radius = 260;
    const rad = (angle * Math.PI) / 180;
    const x = Math.sin(rad) * radius;
    const y = -Math.cos(rad) * radius + radius;

    const cardEl = document.createElement("div");
    cardEl.className = "tarot-card";
    cardEl.style.transform = `translate(${x}px, ${y * 0.32}px) rotate(${angle}deg)`;
    cardEl.style.zIndex = String(i);
    cardEl.dataset.index = String(i);
    cardEl.style.animationDelay = `${(Math.random() * 2).toFixed(2)}s`;

    cardEl.innerHTML = `
      <div class="inner">
        <div class="face back">
          <i class="ti ti-sparkles back-icon" aria-hidden="true"></i>
          <span class="back-corner tl"></span>
          <span class="back-corner tr"></span>
          <span class="back-corner bl"></span>
          <span class="back-corner br"></span>
        </div>
        <div class="face front">
          <div class="icon-badge"><i class="ti fcard-icon"></i></div>
          <div class="fname"></div>
          <div class="forient"></div>
        </div>
      </div>
    `;

    cardEl.addEventListener("click", () => onCardClick(cardEl));
    fanEl.appendChild(cardEl);
  }
}

function onCardClick(cardEl) {
  if (pickIndex >= POSITIONS.length) return;
  if (cardEl.classList.contains("picked")) return;

  const pos = POSITIONS[pickIndex];
  const cardData = currentDeck[Number(cardEl.dataset.index)];

  playChime(CHIME_FREQ[pos.key]);

  cardEl.classList.add("picked", "flipped", `pos-${pickIndex}`);
  const fname = cardEl.querySelector(".fname");
  const forient = cardEl.querySelector(".forient");
  const ficon = cardEl.querySelector(".fcard-icon");
  fname.textContent = cardData.name;
  forient.textContent = cardData.reversed ? "逆位" : "正位";
  forient.className = `forient ${cardData.reversed ? "reversed" : "upright"}`;
  ficon.className = `ti fcard-icon ${cardData.icon || "ti-moon-star"}`;
  cardEl.style.zIndex = "999";

  picks.push({
    position: pos,
    name: cardData.name,
    icon: cardData.icon,
    reversed: cardData.reversed,
    meaning: cardData.reversed ? cardData.reversedMeaning : cardData.uprightMeaning
  });

  pickIndex++;
  updatePrompt();

  if (pickIndex >= POSITIONS.length) {
    setTimeout(showResult, 900);
  }
}

function showResult() {
  fanEl.classList.add("settled");

  revealedCardsEl.innerHTML = "";
  picks.forEach((p, i) => {
    const div = document.createElement("div");
    div.className = `card pos-${i}`;
    div.innerHTML = `
      <div class="position">${p.position.label}</div>
      <div class="icon-badge"><i class="ti ${p.icon || "ti-moon-stars"} card-icon"></i></div>
      <div class="name">${p.name}</div>
      <span class="orientation ${p.reversed ? "reversed" : "upright"}">${p.reversed ? "逆位" : "正位"}</span>
      <div class="meaning">${p.meaning}</div>
    `;
    revealedCardsEl.appendChild(div);
  });

  const topic = topicInput.value.trim();
  topicEchoEl.textContent = topic ? `关于：${topic}` : "";

  resultEl.classList.remove("hidden");
  resultEl.scrollIntoView({ behavior: "smooth", block: "start" });
}

function startShuffle() {
  const deckShuffled = shuffle(TAROT_DECK).slice(0, FAN_COUNT);
  currentDeck = deckShuffled.map(c => ({
    name: c.name,
    icon: c.icon,
    reversed: Math.random() < 0.5,
    uprightMeaning: c.upright,
    reversedMeaning: c.reversed
  }));

  pickIndex = 0;
  picks = [];

  resultEl.classList.add("hidden");
  stageEl.classList.remove("hidden");

  renderFan();
  fanEl.classList.remove("settled");
  updatePrompt();
  stageEl.scrollIntoView({ behavior: "smooth", block: "start" });
}

shuffleBtn.addEventListener("click", startShuffle);

resetBtn.addEventListener("click", () => {
  resultEl.classList.add("hidden");
  topicInput.value = "";
  backgroundInput.value = "";
  aiResultEl.classList.add("hidden");
  aiResultEl.textContent = "";
  aiErrorEl.classList.add("hidden");
  startShuffle();
});

async function requestAiInterpretation() {
  aiErrorEl.classList.add("hidden");
  aiResultEl.classList.add("hidden");
  aiBtn.disabled = true;
  aiBtn.textContent = "解读中…";

  const loadingEl = document.createElement("div");
  loadingEl.className = "ai-loading";
  loadingEl.innerHTML = `<span>正在结合牌意与你的背景生成解读</span><span class="dot"></span><span class="dot"></span><span class="dot"></span>`;
  aiBtn.insertAdjacentElement("afterend", loadingEl);

  const payload = {
    topic: topicInput.value.trim(),
    background: backgroundInput.value.trim(),
    cards: picks.map(p => ({
      positionLabel: p.position.label,
      name: p.name,
      reversed: p.reversed,
      meaning: p.meaning
    }))
  };

  try {
    const res = await fetch("/api/interpret", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();

    loadingEl.remove();
    aiBtn.disabled = false;
    aiBtn.textContent = "获取 AI 深度解读";

    if (!res.ok) {
      aiErrorEl.textContent = data.error || "解读请求失败，请稍后再试。";
      aiErrorEl.classList.remove("hidden");
      return;
    }

    aiResultEl.textContent = data.interpretation || "没有获取到解读内容，请重试。";
    aiResultEl.classList.remove("hidden");
  } catch (err) {
    loadingEl.remove();
    aiBtn.disabled = false;
    aiBtn.textContent = "获取 AI 深度解读";
    aiErrorEl.textContent = "网络请求出错，请检查网络后重试。";
    aiErrorEl.classList.remove("hidden");
  }
}

aiBtn.addEventListener("click", requestAiInterpretation);
