/* ==========================================
   CampusMind JavaScript - State & Logic
   ========================================== */

// 1. Question Data
const questions = [
  {
    id: 1,
    category: "학업 & 진로",
    key: "academic",
    text: "최근 학업 성적이나 과제 부담으로 인해 심한 압박감을 느낍니다."
  },
  {
    id: 2,
    category: "학업 & 진로",
    key: "academic",
    text: "취업이나 미래 진로에 대한 불안감으로 밤에 잠을 설칠 때가 자주 있습니다."
  },
  {
    id: 3,
    category: "학업 & 진로",
    key: "academic",
    text: "시험 기간이나 과제 제출 마감일이 다가올 때 극심한 불안을 느낍니다."
  },
  {
    id: 4,
    category: "대인관계 & 사회성",
    key: "social",
    text: "학과 선후배, 동기, 혹은 주변 사람들과의 소통 및 관계에서 피로감을 느낍니다."
  },
  {
    id: 5,
    category: "대인관계 & 사회성",
    key: "social",
    text: "주변 동기들에 비해 나만 뒤처지고 고립되어 있다는 느낌을 종종 받습니다."
  },
  {
    id: 6,
    category: "생활 패턴 & 건강",
    key: "lifestyle",
    text: "불규칙한 식사, 운동 부족 등 망가진 생활 습관으로 체력이 많이 저하되었습니다."
  },
  {
    id: 7,
    category: "생활 패턴 & 건강",
    key: "lifestyle",
    text: "학업, 아르바이트 등으로 수면 시간이 항상 부족하다고 느낍니다."
  },
  {
    id: 8,
    category: "생활 패턴 & 건강",
    key: "lifestyle",
    text: "나만을 위한 여가 시간이나 편안히 쉴 수 있는 시간이 거의 없습니다."
  },
  {
    id: 9,
    category: "현실적 환경 & 재정",
    key: "environment",
    text: "등록금, 생활비, 월세 등 경제적 요인으로 인한 압박감과 걱정이 큽니다."
  },
  {
    id: 10,
    category: "현실적 환경 & 재정",
    key: "environment",
    text: "자취 생활의 외로움이나 기숙사 등 거주 환경에서 오는 스트레스가 있습니다."
  }
];

// Category info mapping
const categories = {
  academic: { name: "학업 & 진로", min: 3, max: 15, class: "acad" },
  social: { name: "대인관계 & 사회성", min: 2, max: 10, class: "rel" },
  lifestyle: { name: "생활 패턴 & 건강", min: 3, max: 15, class: "lifestyle" },
  environment: { name: "현실적 환경 & 재정", min: 2, max: 10, class: "environ" }
};

// 2. State Variables
let currentQuestionIndex = 0;
let answers = Array(questions.length).fill(null);

// Breathing Exercise State
let breathingInterval = null;
let breathingTickInterval = null;
let breathingIsPlaying = false;
let breathingPhase = 0; // 0: Inhale, 1: Hold, 2: Exhale
let breathingTimeLeft = 4; // seconds for each phase
let breathingCyclesCompleted = 0;
let breathingElapsedMs = 0;
const PHASE_DURATION_MS = 4000;

// DOM Elements
const screenIntro = document.getElementById("screen-intro");
const screenQuiz = document.getElementById("screen-quiz");
const screenResults = document.getElementById("screen-results");
const screenBreathing = document.getElementById("screen-breathing");

const btnStart = document.getElementById("btn-start");
const btnQuizBack = document.getElementById("btn-quiz-back");
const btnRestart = document.getElementById("btn-restart");
const btnGoBreathing = document.getElementById("btn-go-breathing");
const btnBreathingBack = document.getElementById("btn-breathing-back");
const btnBreathingToggle = document.getElementById("btn-breathing-toggle");

const progressFill = document.getElementById("progress-fill");
const progressText = document.getElementById("progress-text");
const questionCategory = document.getElementById("question-category");
const questionTitle = document.getElementById("question-title");
const optionsContainer = document.getElementById("options-container");

const stressLevelName = document.getElementById("stress-level-name");
const totalScoreNum = document.getElementById("total-score-num");
const stressBriefDesc = document.getElementById("stress-brief-desc");
const breakdownList = document.getElementById("breakdown-list");
const customAdviceContent = document.getElementById("custom-advice-content");

const breathingBubble = document.getElementById("breathing-bubble");
const breathingAction = document.getElementById("breathing-action");
const breathingTimer = document.getElementById("breathing-timer");
const breathingCycleCount = document.getElementById("breathing-cycle-count");
const ringFill = document.getElementById("ring-fill");

// 3. Navigation Helpers
function showScreen(screen) {
  // Hide all screens
  [screenIntro, screenQuiz, screenResults, screenBreathing].forEach(s => {
    s.classList.remove("active");
  });
  // Show target screen
  screen.classList.add("active");
}

// 4. Quiz Logic
function initQuiz() {
  currentQuestionIndex = 0;
  answers = Array(questions.length).fill(null);
  renderQuestion();
  showScreen(screenQuiz);
}

function renderQuestion() {
  const q = questions[currentQuestionIndex];
  
  // Update progress
  const progressPercent = ((currentQuestionIndex) / questions.length) * 100;
  progressFill.style.width = `${progressPercent || 5}%`;
  progressText.textContent = `질문 ${currentQuestionIndex + 1} / ${questions.length}`;
  
  // Category Tag & Title
  questionCategory.textContent = q.category;
  questionTitle.textContent = q.text;
  
  // Animation reset
  questionTitle.style.animation = 'none';
  questionTitle.offsetHeight; // trigger reflow
  questionTitle.style.animation = 'fadeInUp 0.4s ease forwards';
  
  // Reset active styles on options
  const optionButtons = optionsContainer.querySelectorAll(".option-btn");
  optionButtons.forEach(btn => {
    const scoreVal = parseInt(btn.getAttribute("data-score"));
    if (answers[currentQuestionIndex] === scoreVal) {
      btn.style.borderColor = "var(--color-primary)";
      btn.style.background = "rgba(139, 92, 246, 0.15)";
    } else {
      btn.style.borderColor = "";
      btn.style.background = "";
    }
  });
}

function handleOptionSelect(score) {
  answers[currentQuestionIndex] = score;
  
  // Briefly highlight selection before advancing
  const selectedBtn = optionsContainer.querySelector(`[data-score="${score}"]`);
  selectedBtn.style.transform = "scale(0.95)";
  
  setTimeout(() => {
    selectedBtn.style.transform = "";
    
    if (currentQuestionIndex < questions.length - 1) {
      currentQuestionIndex++;
      renderQuestion();
    } else {
      calculateAndShowResults();
    }
  }, 180);
}

// 5. Results Logic
function calculateAndShowResults() {
  // Aggregate scores by category key
  const categoryScores = {
    academic: 0,
    social: 0,
    lifestyle: 0,
    environment: 0
  };
  
  let totalScore = 0;
  
  questions.forEach((q, idx) => {
    const val = answers[idx];
    categoryScores[q.key] += val;
    totalScore += val;
  });

  // Calculate percentages (0% to 100%) for each category
  const categoryPercentages = {};
  for (const [key, meta] of Object.entries(categories)) {
    const raw = categoryScores[key];
    // Map from [min, max] to [0, 100]
    categoryPercentages[key] = Math.round(((raw - meta.min) / (meta.max - meta.min)) * 100);
  }

  // Display Total Score Badge & Label
  totalScoreNum.textContent = totalScore;
  
  let level = "";
  let levelDesc = "";
  let levelClass = "";
  
  if (totalScore <= 20) {
    level = "안정군 (Stable)";
    levelClass = "stress-stable";
    levelDesc = "현재 스트레스 지수가 매우 안정적입니다. 일상에서 균형 있는 상태를 유지하고 계십니다. 가벼운 취미와 긍정적인 루틴을 이어나가며 마인드웰니스를 키워 보세요.";
  } else if (totalScore <= 32) {
    level = "경계군 (Mild Stress)";
    levelClass = "stress-warning";
    levelDesc = "스트레스 지수가 소폭 상승한 상태입니다. 특정 요인으로 인한 피로감이 서서히 쌓이고 있을 수 있으니 가벼운 운동이나 여가를 통해 휴식을 확보하세요.";
  } else if (totalScore <= 42) {
    level = "위험군 (High Stress)";
    levelClass = "stress-danger";
    levelDesc = "스트레스 수준이 다소 높은 '위험' 단계입니다. 심리적 압박으로 인해 수면 부족이나 무기력이 지속될 수 있으니 스스로에게 집중하는 시간을 확보하고 부담을 덜어내야 합니다.";
  } else {
    level = "고위험군 (Extreme Stress)";
    levelClass = "stress-danger";
    levelDesc = "매우 심한 압박감과 피로를 겪고 있는 '고위험군' 상태입니다. 몸과 마음의 에너지가 크게 고갈되었으니 하던 일의 강도를 낮추고 확실한 휴식을 취하시거나, 필요한 경우 학내 상담 센터의 도움을 받는 것을 적극 권장합니다.";
  }

  stressLevelName.textContent = level;
  stressLevelName.className = `stress-level-title ${levelClass}`;
  stressBriefDesc.textContent = levelDesc;

  // Breakdown Render
  breakdownList.innerHTML = "";
  for (const [key, meta] of Object.entries(categories)) {
    const val = categoryPercentages[key];
    const raw = categoryScores[key];
    const maxVal = meta.max;
    
    const itemHtml = `
      <div class="breakdown-item">
        <div class="breakdown-header">
          <span class="breakdown-name">${meta.name}</span>
          <span class="breakdown-val">${raw}/${maxVal}점 (${val}%)</span>
        </div>
        <div class="breakdown-bar-bg">
          <div class="breakdown-bar-fill" style="width: ${val}%"></div>
        </div>
      </div>
    `;
    breakdownList.insertAdjacentHTML("beforeend", itemHtml);
  }

  // Draw Radar Chart
  drawRadarChart(categoryPercentages);

  // Customize Advice based on highest stress category
  const sortedCategories = Object.keys(categoryPercentages).sort((a, b) => categoryPercentages[b] - categoryPercentages[a]);
  const highestCat = sortedCategories[0];
  const highestVal = categoryPercentages[highestCat];

  let adviceHtml = "";
  if (highestVal < 30) {
    adviceHtml = `
      현재 가장 고민이 되는 특별한 스트레스 도메인은 없는 것으로 보입니다. 아주 바람직합니다! 
      스스로 감정을 통제하고 다루는 능력이 우수하므로, 지금처럼 긍정적인 생활 패턴을 이어나가시길 권장합니다.
    `;
  } else {
    switch (highestCat) {
      case "academic":
        adviceHtml = `
          진단 결과 <span class="advice-highlight">학업 및 장래 진로</span>와 관련된 스트레스 요인이 가장 두드러집니다.<br><br>
          📍 <strong>실천 가능한 솔루션:</strong><br>
          - 거대한 학업 목표나 불확실한 미래 걱정을 하루 단위의 <strong>작고 구체적인 계획</strong>으로 쪼개어 보세요.<br>
          - '완벽해야만 한다'는 부담을 덜고, 하루에 10분씩 머리를 완전히 비우는 멍때리기 루틴을 추가해보세요.
        `;
        break;
      case "social":
        adviceHtml = `
          진단 결과 <span class="advice-highlight">대인관계 및 사회적 소통</span>에서 오는 피로가 가장 높게 집계되었습니다.<br><br>
          📍 <strong>실천 가능한 솔루션:</strong><br>
          - 타인의 시선이나 거절에 대한 과도한 불안감을 내려놓는 연습이 필요합니다. 때로는 '아니오'라고 말하며 경계를 지켜보세요.<br>
          - 굳이 모든 친구들과 잘 지내려고 에너지를 소모하지 말고, 나를 정서적으로 지탱해주는 깊고 편안한 한두 사람과의 관계에만 집중하세요.
        `;
        break;
      case "lifestyle":
        adviceHtml = `
          진단 결과 <span class="advice-highlight">생활 습관 및 피지컬 건강</span> 상태의 불균형이 가장 심한 스트레스 요인입니다.<br><br>
          📍 <strong>실천 가능한 솔루션:</strong><br>
          - 생체 리듬의 핵심은 <strong>규칙적인 수면</strong>입니다. 자기 전 30분은 스마트폰 화면을 꺼두는 것부터 시작하세요.<br>
          - 영양가 있는 가벼운 식사를 제시간에 하고, 하루 15분 이상 햇볕을 받으며 가볍게 걷는 산책을 통해 멜라토닌 분비를 늘려보세요.
        `;
        break;
      case "environment":
        adviceHtml = `
          진단 결과 <span class="advice-highlight">경제적 부담 및 주거/자취 생활</span> 등 외부 환경 요인이 큰 비중을 차지하고 있습니다.<br><br>
          📍 <strong>실천 가능한 솔루션:</strong><br>
          - 교내 장학금 정보, 근로 장학생 기회 또는 청년 주거 정책 복지 포털(예: 청년포털 등)의 주거 보증금 지원 등을 적극 노크해보세요.<br>
          - 통제하기 어려운 거시적인 고민(물가 상승, 부모님과의 소통 등)은 '지금 당장 내가 바꿀 수 있는 부분'과 '그렇지 못한 부분'으로 냉정하게 나누어, 후자에 대해서는 생각의 스위치를 꺼두는 심리적 방어벽을 세우는 것이 유리합니다.
        `;
        break;
    }
  }
  customAdviceContent.innerHTML = adviceHtml;

  showScreen(screenResults);
}

// 6. SVG Radar Chart Drawing
function drawRadarChart(percentages) {
  const chartSvg = document.getElementById("radar-chart");
  
  // Clear dynamic elements (retain defs)
  const dynamicElems = chartSvg.querySelectorAll("polygon, line, circle, text");
  dynamicElems.forEach(el => el.remove());

  const cx = 160;
  const cy = 160;
  const maxR = 100;

  // Directions (4 dimensions layout)
  // 0: Academic (North) -> -90 deg
  // 1: Social (East) -> 0 deg
  // 2: Lifestyle (South) -> 90 deg
  // 3: Environment (West) -> 180 deg
  const angles = [
    -Math.PI / 2,      // Up
    0,                 // Right
    Math.PI / 2,       // Down
    Math.PI            // Left
  ];

  const keys = ["academic", "social", "lifestyle", "environment"];
  const displayNames = ["학업/진로", "인간관계", "생활/건강", "재정/환경"];

  // 1. Draw Grid Lines (Concentric Diamonds)
  const gridLevels = [0.25, 0.5, 0.75, 1.0];
  gridLevels.forEach((level) => {
    let pointsStr = "";
    angles.forEach(angle => {
      const x = cx + maxR * level * Math.cos(angle);
      const y = cy + maxR * level * Math.sin(angle);
      pointsStr += `${x},${y} `;
    });
    
    const polygon = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
    polygon.setAttribute("points", pointsStr.trim());
    polygon.setAttribute("class", level === 1.0 ? "radar-grid-line" : "radar-grid-line-dashed");
    chartSvg.appendChild(polygon);
  });

  // 2. Draw Axis Lines & Outer Labels
  angles.forEach((angle, idx) => {
    const xEnd = cx + maxR * Math.cos(angle);
    const yEnd = cy + maxR * Math.sin(angle);

    // Axis line
    const axisLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
    axisLine.setAttribute("x1", cx);
    axisLine.setAttribute("y1", cy);
    axisLine.setAttribute("x2", xEnd);
    axisLine.setAttribute("y2", yEnd);
    axisLine.setAttribute("class", "radar-axis");
    chartSvg.appendChild(axisLine);

    // Outer node dot
    const nodeDot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    nodeDot.setAttribute("cx", xEnd);
    nodeDot.setAttribute("cy", yEnd);
    nodeDot.setAttribute("r", 3);
    nodeDot.setAttribute("class", "radar-axis-point");
    chartSvg.appendChild(nodeDot);

    // Outer Labels Position calculation
    let labelOffset = 20;
    let textAnchor = "middle";
    
    if (idx === 1) { // East
      labelOffset = 25;
      textAnchor = "start";
    } else if (idx === 3) { // West
      labelOffset = 25;
      textAnchor = "end";
    }

    const lx = cx + (maxR + labelOffset) * Math.cos(angle);
    const ly = cy + (maxR + labelOffset) * Math.sin(angle);

    // Create Label Text Node
    const textNode = document.createElementNS("http://www.w3.org/2000/svg", "text");
    textNode.setAttribute("x", lx);
    textNode.setAttribute("y", idx === 0 ? ly - 5 : idx === 2 ? ly + 5 : ly);
    textNode.setAttribute("class", "radar-label");
    textNode.setAttribute("text-anchor", textAnchor);
    textNode.textContent = displayNames[idx];
    chartSvg.appendChild(textNode);
  });

  // 3. Draw User Score Area (Polygon & dots)
  let valuePointsStr = "";
  const dotCoords = [];

  angles.forEach((angle, idx) => {
    const key = keys[idx];
    const pct = percentages[key] / 100;
    
    // Set a tiny floor so it is always a shape and never a point at center
    const adjustedPct = Math.max(pct, 0.05); 
    
    const vx = cx + maxR * adjustedPct * Math.cos(angle);
    const vy = cy + maxR * adjustedPct * Math.sin(angle);
    
    valuePointsStr += `${vx},${vy} `;
    dotCoords.push({ x: vx, y: vy, pct: percentages[key] });
  });

  // Dynamic polygon representing stress scores
  const scoreArea = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
  scoreArea.setAttribute("points", valuePointsStr.trim());
  scoreArea.setAttribute("class", "radar-value-area");
  chartSvg.appendChild(scoreArea);

  // Dots and value numbers at the corners of user score polygon
  dotCoords.forEach((coord, idx) => {
    const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    dot.setAttribute("cx", coord.x);
    dot.setAttribute("cy", coord.y);
    dot.setAttribute("r", 4);
    dot.setAttribute("class", "radar-value-point");
    chartSvg.appendChild(dot);

    // Put a small value label above or near the dot
    const valText = document.createElementNS("http://www.w3.org/2000/svg", "text");
    const angle = angles[idx];
    
    // Offset slightly outward from the dot
    const tx = coord.x + 14 * Math.cos(angle);
    const ty = coord.y + 14 * Math.sin(angle);

    valText.setAttribute("x", tx);
    valText.setAttribute("y", ty + 3);
    valText.setAttribute("class", "radar-label-val");
    valText.setAttribute("text-anchor", "middle");
    valText.textContent = `${coord.pct}%`;
    chartSvg.appendChild(valText);
  });
}

// 7. Interactive Breathing Guide Logic
function startBreathingExercise() {
  if (breathingIsPlaying) return;
  
  breathingIsPlaying = true;
  btnBreathingToggle.textContent = "일시정지";
  btnBreathingToggle.className = "btn btn-secondary";
  
  breathingCyclesCompleted = 0;
  breathingCycleCount.textContent = "0";
  breathingPhase = 0; // Inhale
  breathingTimeLeft = 4;
  breathingElapsedMs = 0;
  
  triggerBreathingPhase();
}

function stopBreathingExercise() {
  breathingIsPlaying = false;
  btnBreathingToggle.textContent = "호흡 운동 시작하기";
  btnBreathingToggle.className = "btn btn-primary";
  
  clearInterval(breathingInterval);
  clearInterval(breathingTickInterval);
  
  breathingAction.textContent = "숨 고르기";
  breathingTimer.textContent = "준비";
  breathingBubble.style.transform = "scale(1)";
  ringFill.style.strokeDashoffset = "301.6";
}

function triggerBreathingPhase() {
  clearInterval(breathingInterval);
  clearInterval(breathingTickInterval);
  
  breathingElapsedMs = 0;

  // Set action labels and circle sizes
  if (breathingPhase === 0) { // INHALE
    breathingAction.textContent = "숨 들이마시기";
    breathingAction.style.color = "var(--color-secondary)";
    breathingBubble.style.transform = "scale(1.35)";
  } else if (breathingPhase === 1) { // HOLD
    breathingAction.textContent = "잠시 멈추기";
    breathingAction.style.color = "#a78bfa";
    breathingBubble.style.transform = "scale(1.35)";
  } else if (breathingPhase === 2) { // EXHALE
    breathingAction.textContent = "숨 천천히 내쉬기";
    breathingAction.style.color = "var(--color-primary)";
    breathingBubble.style.transform = "scale(1.0)";
  }

  breathingTimer.textContent = `${breathingTimeLeft}초`;

  // 1-second countdown tick
  breathingTickInterval = setInterval(() => {
    breathingTimeLeft--;
    if (breathingTimeLeft >= 0) {
      breathingTimer.textContent = `${breathingTimeLeft}초`;
    }
  }, 1000);

  // Smooth frame updates (every 50ms) to animate the circle perimeter loading ring
  const updateIntervalMs = 50;
  const totalCircumference = 301.6; // 2 * Math.PI * 48
  
  breathingInterval = setInterval(() => {
    breathingElapsedMs += updateIntervalMs;
    
    // Calculate stroke offset
    // As time increases, loading fill increases (offset goes from 301.6 to 0)
    let ratio = breathingElapsedMs / PHASE_DURATION_MS;
    if (ratio > 1.0) ratio = 1.0;
    
    const offset = totalCircumference * (1.0 - ratio);
    ringFill.style.strokeDashoffset = offset;

    // Phase transition check
    if (breathingElapsedMs >= PHASE_DURATION_MS) {
      clearInterval(breathingInterval);
      clearInterval(breathingTickInterval);
      
      // Advance Phase
      breathingPhase = (breathingPhase + 1) % 3;
      breathingTimeLeft = 4;
      
      // Cycle completion counter
      if (breathingPhase === 0) {
        breathingCyclesCompleted++;
        breathingCycleCount.textContent = breathingCyclesCompleted;
      }
      
      triggerBreathingPhase();
    }
  }, updateIntervalMs);
}

function toggleBreathing() {
  if (breathingIsPlaying) {
    stopBreathingExercise();
  } else {
    startBreathingExercise();
  }
}

// 8. Event Listeners Initialization
function initApp() {
  // Welcome page start button
  btnStart.addEventListener("click", initQuiz);

  // Quiz page option buttons
  optionsContainer.addEventListener("click", (e) => {
    const btn = e.target.closest(".option-btn");
    if (!btn) return;
    const score = parseInt(btn.getAttribute("data-score"));
    handleOptionSelect(score);
  });

  // Quiz page back button
  btnQuizBack.addEventListener("click", () => {
    if (currentQuestionIndex > 0) {
      currentQuestionIndex--;
      renderQuestion();
    } else {
      showScreen(screenIntro);
    }
  });

  // Results restart button
  btnRestart.addEventListener("click", initQuiz);

  // Results go-to-breathing button
  btnGoBreathing.addEventListener("click", () => {
    stopBreathingExercise(); // reset state
    showScreen(screenBreathing);
  });

  // Breathing back button
  btnBreathingBack.addEventListener("click", () => {
    stopBreathingExercise();
    showScreen(screenResults);
  });

  // Breathing toggle start/stop
  btnBreathingToggle.addEventListener("click", toggleBreathing);
}

// Kickstart when document loads
document.addEventListener("DOMContentLoaded", initApp);
