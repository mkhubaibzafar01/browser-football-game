const aimButtons = document.querySelectorAll(".aim-btn");
const shootBtn = document.getElementById("shootBtn");
const keeper = document.getElementById("keeper");
const ball = document.getElementById("ball");
const message = document.getElementById("message");
const scoreEl = document.getElementById("score");
const savesEl = document.getElementById("saves");
const roundEl = document.getElementById("round");
const resultModal = document.getElementById("resultModal");
const soundToggle = document.getElementById("soundToggle");
let aim = "center", score = 0, saves = 0, round = 1, busy = false, soundOn = true;
let audioContext;

aimButtons.forEach(button => button.addEventListener("click", () => {
  if (busy) return;
  aim = button.dataset.aim;
  aimButtons.forEach(item => item.classList.toggle("selected", item === button));
}));

function beep(frequency = 440, duration = .12) {
  if (!soundOn) return;
  try {
    audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.frequency.value = frequency;
    oscillator.connect(gain); gain.connect(audioContext.destination);
    gain.gain.setValueAtTime(.07, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + duration);
    oscillator.start(); oscillator.stop(audioContext.currentTime + duration);
  } catch (error) { /* Sound is optional if the browser blocks audio. */ }
}

function resetPositions() {
  ball.style.left = "50%"; ball.style.top = "49px"; ball.style.transform = "translateX(-50%) scale(1)";
  keeper.style.left = "50%"; keeper.style.transform = "translateX(-50%)";
}

function finishRound(goal) {
  if (goal) {
    score++; scoreEl.textContent = score;
    message.textContent = "GOOOAL! What a finish!";
    beep(660, .22);
  } else {
    saves++; savesEl.textContent = saves;
    message.textContent = "SAVED! The keeper got there!";
    beep(170, .25);
  }
  round++;
  if (round > 5) {
    setTimeout(() => {
      document.getElementById("resultTitle").textContent = score >= 3 ? "WHAT A PERFORMANCE!" : "NICE TRY!";
      document.getElementById("resultText").textContent = `You scored ${score} out of 5 shots.`;
      resultModal.classList.add("show");
      resultModal.setAttribute("aria-hidden", "false");
    }, 850);
  } else {
    roundEl.textContent = `${round} / 5`;
    setTimeout(() => {
      resetPositions();
      message.textContent = "Your next shot. Pick a corner!";
      busy = false; shootBtn.disabled = false;
    }, 900);
  }
}

shootBtn.addEventListener("click", () => {
  if (busy || round > 5) return;
  busy = true; shootBtn.disabled = true;
  message.textContent = "You take the shot...";
  const keeperChoices = ["left", "center", "right"];
  const keeperAim = keeperChoices[Math.floor(Math.random() * keeperChoices.length)];
  const scored = aim !== keeperAim;
  const positions = {left: "25%", center: "50%", right: "75%"};
  keeper.style.left = positions[keeperAim];
  keeper.style.transform = `translateX(-50%) ${keeperAim === "left" ? "rotate(-18deg)" : keeperAim === "right" ? "rotate(18deg)" : "scale(1.08)"}`;
  ball.style.left = positions[aim];
  ball.style.top = "-90px";
  ball.style.transform = "translateX(-50%) scale(.65)";
  setTimeout(() => finishRound(scored), 520);
});

document.getElementById("playAgain").addEventListener("click", () => {
  score = 0; saves = 0; round = 1; busy = false;
  scoreEl.textContent = "0"; savesEl.textContent = "0"; roundEl.textContent = "1 / 5";
  resultModal.classList.remove("show"); resultModal.setAttribute("aria-hidden", "true");
  shootBtn.disabled = false; aim = "center";
  aimButtons.forEach(button => button.classList.toggle("selected", button.dataset.aim === "center"));
  resetPositions(); message.textContent = "Choose a corner to take your shot!";
});

soundToggle.addEventListener("click", () => {
  soundOn = !soundOn;
  soundToggle.textContent = soundOn ? "🔊 Sound: On" : "🔇 Sound: Off";
  soundToggle.setAttribute("aria-pressed", String(!soundOn));
});
