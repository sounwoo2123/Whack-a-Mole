document.addEventListener("DOMContentLoaded", () => {

  // ---- 화면 요소 ----
  const titleScreen = document.getElementById("title-screen");
  const gameScreen = document.getElementById("game-screen");
  const startBtn = document.getElementById("startBtn");
  const scoreEl = document.getElementById("score");
  const timeEl = document.getElementById("time");
  const holes = document.querySelectorAll(".hole");
  const endMessage = document.getElementById("end-message");
  const highScoreEl = document.getElementById("high-score");
  const playTimeInput = document.getElementById("playTime");

  let score = 0;          
  let highScore = 0;      
  let totalTime = 15;     
  let timeUp = false;     
  let lastHole = null;    
  let gameTimer = null;   
  let peepInterval = 1000; 
  let isGameRunning = false;

  // ---- 구멍 랜덤 선택 ----
  function randomHole() {
    const idx = Math.floor(Math.random() * holes.length);
    const hole = holes[idx];
    if (hole === lastHole) return randomHole();
    lastHole = hole;
    return hole;
  }

  // ---- 두더지 등장 ----
  function peep() {
    if (timeUp) return;

    const hole = randomHole();
    const mole = document.createElement("div");
    mole.classList.add("mole", "up");
    hole.appendChild(mole);

    // 두더지 클릭
    mole.addEventListener("click", () => {
      if (!mole.classList.contains("hit")) {
        mole.classList.add("hit");
        score++;
        scoreEl.textContent = score;
      }
      mole.remove();
    });

    // 두더지 체류 시간 = 난이도와 최고점수 기반으로 조절
    let stayTime = Math.max(200, peepInterval - 200); // 최소 200ms
    setTimeout(() => {
      if (mole && mole.parentNode) mole.remove();
    }, stayTime);

    // 다음 두더지 등장
    let nextTime = Math.max(200, peepInterval - highScore * 20);
    setTimeout(peep, nextTime);
  }

  // ---- 게임 시작 ----
  function startGame() {
    if (isGameRunning) return;
    isGameRunning = true;

    const selectedDifficulty = document.querySelector('input[name="difficulty"]:checked').value;

    // 난이도별 기본 속도
    if (selectedDifficulty === "easy") peepInterval = 1100;
    else if (selectedDifficulty === "normal") peepInterval = 800;
    else if (selectedDifficulty === "hard") peepInterval = 650;

    // 최고 점수 기반 속도 조절
    peepInterval = Math.max(200, peepInterval - highScore * 20);

    // 사용자 입력 플레이 시간 적용
    totalTime = parseInt(playTimeInput.value) || 15;

    // 화면 전환
    titleScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");
    endMessage.classList.add("hidden");
    highScoreEl.classList.remove("hidden");

    // 초기화
    score = 0;
    timeUp = false;
    scoreEl.textContent = score;
    timeEl.textContent = totalTime;

    peep(); // 첫 두더지 등장

    // 전체 시간 감소 타이머
    gameTimer = setInterval(() => {
      totalTime--;
      timeEl.textContent = totalTime;
      if (totalTime <= 0) endGame();
    }, 1000);
  }

  // ---- 게임 종료 ----
  function endGame() {
    timeUp = true;
    isGameRunning = false;
    clearInterval(gameTimer);

    // 남아있는 두더지 제거
    document.querySelectorAll(".mole").forEach(m => m.remove());

    // 최고 점수 갱신
    if (score > highScore) highScore = score;

    // 종료 메시지 표시
    endMessage.textContent = `게임 종료! 점수: ${score}점`;
    endMessage.classList.remove("hidden");

    highScoreEl.textContent = `🏆 최고 점수: ${highScore}점`;
    highScoreEl.classList.remove("hidden");

    // 2초 후 타이틀 화면 복귀
    setTimeout(() => {
      endMessage.classList.add("hidden");
      gameScreen.classList.add("hidden");
      titleScreen.classList.remove("hidden");
    }, 2000);
  }

  // ---- 시작 버튼 이벤트 ----
  startBtn.addEventListener("click", startGame);
});
