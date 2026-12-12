const ambient = document.querySelector("#ambient");
const birthdayScreen = document.querySelector("#birthday-screen");
const balloonScreen = document.querySelector("#balloon-screen");
const cakeScreen = document.querySelector("#cake-screen");
const bouquetScreen = document.querySelector("#bouquet-screen");
const surpriseScreen = document.querySelector("#surprise-screen");
const memoriesScreen = document.querySelector("#memories-screen");
const yesButton = document.querySelector("#yes-button");
const noButton = document.querySelector("#no-button");
const choiceArea = document.querySelector("#choice-buttons");
const playfulMessage = document.querySelector("#playful-message");
const backButton = document.querySelector("#back-button");
const restartButton = document.querySelector("#restart-button");
const memoriesOpenButton = document.querySelector("#memories-open-button");
const memoriesBackButton = document.querySelector("#memories-back-button");
const musicToggle = document.querySelector("#music-toggle");
const musicIcon = document.querySelector("#music-icon");
const musicStatus = document.querySelector("#music-status");
const continueButton = document.querySelector("#continue-button");
const blowButton = document.querySelector("#blow-button");
const nextButton = document.querySelector("#next-button");
const openLetterButton = document.querySelector("#open-letter-button");
const envelopeButton = document.querySelector("#envelope-button");
const letterStage = document.querySelector("#letter-stage");
const letterPaper = document.querySelector("#letter-paper");
const envelopeInstruction = document.querySelector("#envelope-instruction");
const finalSurpriseButton = document.querySelector("#final-surprise-button");
const finalScreen = document.querySelector("#final-screen");
const finalParticles = document.querySelector("#final-particles");
const balloonProgress = document.querySelector("#balloon-progress");
const pinkBalloonSurprise = document.querySelector("#pink-balloon-surprise");
const purpleBalloonSurprise = document.querySelector("#purple-balloon-surprise");
const blueBalloonSurprise = document.querySelector("#blue-balloon-surprise");
const balloonSurpriseImages = [pinkBalloonSurprise, purpleBalloonSurprise, blueBalloonSurprise];
const balloonButtons = document.querySelectorAll(".balloon");
const cakeScene = document.querySelector("#cake-scene");
const wishMessage = document.querySelector("#wish-message");
const memoryGate = document.querySelector("#memory-gate");
const memoryUnlockForm = document.querySelector("#memory-unlock-form");
const memoryPassword = document.querySelector("#memory-password");
const memoryFeedback = document.querySelector("#memory-feedback");
const memoriesGallery = document.querySelector("#memories-gallery");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let isTransitioning = false;
let poppedCount = 0;
let finalCelebrationStarted = false;
let finalParticleTimer = 0;
let envelopeFocusTimer = 0;
let audioContext = null;
let musicMasterGain = null;
let musicTimer = 0;
let musicIsPlaying = false;
let musicStartPending = false;
let musicNoteIndex = 0;

const birthdayMelody = [
  523.25, 659.25, 783.99, 659.25,
  587.33, 698.46, 880, 698.46,
  523.25, 659.25, 783.99, 1046.5,
  880, 783.99, 659.25, 523.25
];
const MEMORY_PASSWORD = "kiss me baby";

yesButton.addEventListener("click", () => {
  showScreen(birthdayScreen, balloonScreen, "#balloon-title");
});

backButton.addEventListener("click", () => {
  restartExperience(surpriseScreen);
});

restartButton.addEventListener("click", () => {
  restartExperience(finalScreen);
});

memoriesOpenButton.addEventListener("click", () => {
  pauseFinalCelebration();
  lockMemories();
  showScreen(finalScreen, memoriesScreen, "#memories-title");
});

memoriesBackButton.addEventListener("click", () => {
  lockMemories();
  showScreen(memoriesScreen, finalScreen, "#final-title");
  window.setTimeout(() => {
    if (finalScreen.classList.contains("is-active")) startFinalCelebration();
  }, reduceMotion.matches ? 0 : 450);
});

memoryUnlockForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (memoryPassword.value.trim().toLowerCase() !== MEMORY_PASSWORD) {
    memoryPassword.setAttribute("aria-invalid", "true");
    memoryFeedback.textContent = "Not quite... look for the tiny clue below. ♡";
    memoryPassword.focus();
    return;
  }

  memoryPassword.removeAttribute("aria-invalid");
  memoryFeedback.textContent = "";
  memoryPassword.value = "";
  memoryGate.hidden = true;
  memoriesGallery.hidden = false;
  memoriesScreen.setAttribute("aria-labelledby", "memory-gallery-title");
  memoriesGallery.querySelector("#memory-gallery-title").focus({ preventScroll: true });
});

memoryPassword.addEventListener("input", () => {
  memoryPassword.removeAttribute("aria-invalid");
  memoryFeedback.textContent = "";
});

musicToggle.addEventListener("click", () => {
  if (musicIsPlaying || musicStartPending) {
    stopMusic();
    return;
  }

  startMusic().catch((error) => {
    stopMusic();
    updateMusicButton(false, "Birthday music couldn't start. Check your browser's audio settings.", true);
    console.error("Could not start birthday music:", error);
  });
});

continueButton.addEventListener("click", () => {
  showScreen(balloonScreen, cakeScreen, "#cake-title");
});

blowButton.addEventListener("click", () => {
  blowButton.disabled = true;
  cakeScene.classList.add("is-blown");
  cakeScene.setAttribute("aria-label", "A pink birthday cake with the candle blown out");
  wishMessage.hidden = false;
  nextButton.hidden = false;
  createWishSparkles();
  nextButton.focus({ preventScroll: true });
});

nextButton.addEventListener("click", () => {
  showScreen(cakeScreen, bouquetScreen, "#bouquet-title");
});

openLetterButton.addEventListener("click", () => {
  showScreen(bouquetScreen, surpriseScreen, "#letter-screen-title");
});

envelopeButton.addEventListener("click", () => {
  envelopeButton.disabled = true;
  envelopeButton.setAttribute("aria-expanded", "true");
  letterPaper.hidden = false;
  letterPaper.setAttribute("aria-hidden", "false");
  letterStage.classList.add("is-open");
  envelopeInstruction.textContent = "Your letter is open, just for you ♡";

  window.clearTimeout(envelopeFocusTimer);
  envelopeFocusTimer = window.setTimeout(() => {
    envelopeFocusTimer = 0;
    letterPaper.querySelector("#surprise-title").focus({ preventScroll: true });
    letterPaper.scrollIntoView({
      behavior: reduceMotion.matches ? "auto" : "smooth",
      block: "nearest"
    });
  }, reduceMotion.matches ? 0 : 650);
});

finalSurpriseButton.addEventListener("click", () => {
  finalSurpriseButton.disabled = true;
  showScreen(surpriseScreen, finalScreen, "#final-title");
  startFinalCelebration();
});

balloonButtons.forEach((balloon) => {
  balloon.addEventListener("click", () => popBalloon(balloon));
});

noButton.addEventListener("pointerenter", (event) => {
  if (event.pointerType !== "touch") moveNoButton();
});

noButton.addEventListener("touchstart", moveNoButton, { passive: true });

noButton.addEventListener("click", (event) => {
  event.preventDefault();
  playfulMessage.textContent = "Hehe, try catching me! 🙈";
  moveNoButton();
});

function showScreen(currentScreen, nextScreen, focusSelector) {
  if (isTransitioning) return;
  isTransitioning = true;
  currentScreen.classList.add("is-leaving");
  if (currentScreen === balloonScreen && nextScreen !== balloonScreen) {
    hideBalloonSurpriseImages();
  }

  window.setTimeout(() => {
    currentScreen.classList.remove("is-active", "is-leaving");
    currentScreen.setAttribute("aria-hidden", "true");
    currentScreen.inert = true;

    nextScreen.inert = false;
    nextScreen.setAttribute("aria-hidden", "false");
    nextScreen.classList.add("is-active");
    window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
    nextScreen.querySelector(focusSelector).focus({ preventScroll: true });
    isTransitioning = false;
  }, reduceMotion.matches ? 0 : 420);
}

function popBalloon(balloon) {
  if (balloon.disabled) return;

  balloon.disabled = true;
  balloon.classList.add("is-popping");

  window.setTimeout(() => {
    const balloonBounds = balloon.getBoundingClientRect();
    const item = balloon.closest(".balloon-item");
    item.querySelector(".balloon-message").hidden = false;
    balloon.hidden = true;
    let surpriseImage = null;
    if (balloon.classList.contains("balloon-pink")) {
      surpriseImage = pinkBalloonSurprise;
    } else if (balloon.classList.contains("balloon-purple")) {
      surpriseImage = purpleBalloonSurprise;
    } else if (balloon.classList.contains("balloon-blue")) {
      surpriseImage = blueBalloonSurprise;
    }
    if (surpriseImage) {
      surpriseImage.style.left = `${balloonBounds.left + balloonBounds.width / 2}px`;
      surpriseImage.style.top = `${balloonBounds.top + balloonBounds.height / 2}px`;
      surpriseImage.hidden = false;
      surpriseImage.classList.add("is-revealed");
    }
    poppedCount += 1;
    balloonProgress.textContent = `${poppedCount} of 4 balloons popped`;

    if (poppedCount === balloonButtons.length) {
      continueButton.hidden = false;
      continueButton.focus({ preventScroll: true });
    }
  }, reduceMotion.matches ? 0 : 420);
}

function hideBalloonSurpriseImages() {
  balloonSurpriseImages.forEach((image) => {
    image.hidden = true;
    image.classList.remove("is-revealed");
  });
}

function createWishSparkles() {
  for (let index = 0; index < 22; index += 1) {
    const sparkle = document.createElement("span");
    sparkle.className = "wish-sparkle";
    sparkle.textContent = Math.random() > 0.5 ? "✦" : "✧";
    sparkle.setAttribute("aria-hidden", "true");
    sparkle.style.left = `${8 + Math.random() * 84}%`;
    sparkle.style.top = `${8 + Math.random() * 75}%`;
    sparkle.style.fontSize = `${12 + Math.random() * 13}px`;
    sparkle.style.animationDelay = `${Math.random() * 280}ms`;
    cakeScene.append(sparkle);

    if (reduceMotion.matches) {
      sparkle.style.animation = "none";
      window.setTimeout(() => sparkle.remove(), 1400);
    } else {
      sparkle.addEventListener("animationend", () => sparkle.remove(), { once: true });
    }
  }
}

function startFinalCelebration() {
  if (finalCelebrationStarted) return;

  finalCelebrationStarted = true;
  finalParticles.classList.add("is-active");

  for (const type of ["heart", "petal", "flower", "sparkle"]) {
    createFallingDecoration(true, type, reduceMotion.matches);
  }

  for (let index = 0; index < 24; index += 1) {
    createFallingDecoration(true, undefined, reduceMotion.matches);
  }

  if (reduceMotion.matches) {
    return;
  }

  finalParticleTimer = window.setInterval(() => {
    if (!document.hidden) createFallingDecoration();
  }, 330);
}

function restartExperience(currentScreen) {
  if (isTransitioning) return;

  stopMusic();
  window.clearTimeout(envelopeFocusTimer);
  envelopeFocusTimer = 0;
  window.clearInterval(finalParticleTimer);
  finalParticleTimer = 0;

  poppedCount = 0;
  balloonSurpriseImages.forEach((image) => {
    image.hidden = true;
    image.classList.remove("is-revealed");
    image.style.removeProperty("left");
    image.style.removeProperty("top");
  });
  balloonProgress.textContent = "0 of 4 balloons popped";
  continueButton.hidden = true;
  continueButton.disabled = false;
  balloonButtons.forEach((balloon) => {
    balloon.disabled = false;
    balloon.hidden = false;
    balloon.classList.remove("is-popping");
    balloon.closest(".balloon-item").querySelector(".balloon-message").hidden = true;
  });

  blowButton.disabled = false;
  nextButton.hidden = true;
  wishMessage.hidden = true;
  cakeScene.classList.remove("is-blown");
  cakeScene.setAttribute("aria-label", "A pink birthday cake with one lit candle");
  cakeScene.querySelectorAll(".wish-sparkle").forEach((sparkle) => sparkle.remove());

  envelopeButton.disabled = false;
  envelopeButton.setAttribute("aria-expanded", "false");
  letterStage.classList.remove("is-open");
  letterPaper.hidden = true;
  letterPaper.setAttribute("aria-hidden", "true");
  envelopeInstruction.textContent = "Tap the envelope to open your letter";
  finalSurpriseButton.disabled = false;
  lockMemories();

  finalCelebrationStarted = false;
  finalParticles.classList.remove("is-active");
  finalParticles.replaceChildren();

  noButton.style.removeProperty("--move-x");
  noButton.style.removeProperty("--move-y");
  playfulMessage.textContent = "";
  isTransitioning = false;
  showScreen(currentScreen, birthdayScreen, "#birthday-title");
}

function pauseFinalCelebration() {
  window.clearInterval(finalParticleTimer);
  finalParticleTimer = 0;
  finalCelebrationStarted = false;
  finalParticles.classList.remove("is-active");
  finalParticles.replaceChildren();
}

function lockMemories() {
  memoryUnlockForm.reset();
  memoryPassword.removeAttribute("aria-invalid");
  memoryFeedback.textContent = "";
  memoryGate.hidden = false;
  memoriesGallery.hidden = true;
  memoriesScreen.setAttribute("aria-labelledby", "memories-title");
}

function createFallingDecoration(startAtRandomHeight = false, forcedType, staticOnly = false) {
  const choices = ["heart", "petal", "flower", "sparkle"];
  const type = forcedType || choices[Math.floor(Math.random() * choices.length)];
  const decoration = document.createElement("span");
  decoration.className = `falling-decoration falling-${type}`;
  decoration.textContent = {
    heart: Math.random() > 0.5 ? "♥" : "♡",
    petal: "",
    flower: Math.random() > 0.5 ? "✿" : "❀",
    sparkle: "✧"
  }[type];
  decoration.setAttribute("aria-hidden", "true");
  decoration.style.left = `${Math.random() * 100}%`;
  decoration.style.top = startAtRandomHeight ? `${Math.random() * 90}%` : "-35px";
  decoration.style.fontSize = `${12 + Math.random() * 17}px`;
  decoration.style.setProperty("--drift", `${Math.random() * 140 - 70}px`);
  if (staticOnly) {
    decoration.style.animation = "none";
  } else {
    decoration.style.animationDuration = `${6 + Math.random() * 5}s`;
  }
  finalParticles.append(decoration);
  if (!staticOnly) {
    decoration.addEventListener("animationend", () => decoration.remove(), { once: true });
  }
}

async function startMusic() {
  if (musicStartPending || musicIsPlaying) return;

  if (!window.AudioContext) {
    updateMusicButton(false, "Birthday music isn't supported in this browser.", true);
    return;
  }

  musicStartPending = true;
  try {
    if (!audioContext) {
      audioContext = new window.AudioContext();
      musicMasterGain = audioContext.createGain();
      musicMasterGain.gain.value = 0;
      musicMasterGain.connect(audioContext.destination);
    }

    await audioContext.resume();
    if (!musicStartPending) return;
    if (audioContext.state !== "running") {
      throw new Error("The audio context did not start.");
    }

    musicIsPlaying = true;
    musicNoteIndex = 0;
    musicMasterGain.gain.setTargetAtTime(0.18, audioContext.currentTime, 0.08);
    updateMusicButton(true, "Birthday music is playing.");
    playMusicNote();
    musicTimer = window.setInterval(playMusicNote, 620);
  } finally {
    musicStartPending = false;
  }
}

function playMusicNote() {
  if (!musicIsPlaying || !audioContext || !musicMasterGain) return;

  const frequency = birthdayMelody[musicNoteIndex];
  musicNoteIndex = (musicNoteIndex + 1) % birthdayMelody.length;
  const startTime = audioContext.currentTime;
  playMusicTone(frequency, 0.22, startTime);
  playMusicTone(frequency * 2, 0.055, startTime);
}

function playMusicTone(frequency, volume, startTime) {
  const oscillator = audioContext.createOscillator();
  const noteGain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, startTime);
  noteGain.gain.setValueAtTime(0.0001, startTime);
  noteGain.gain.exponentialRampToValueAtTime(volume, startTime + 0.04);
  noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.56);
  oscillator.connect(noteGain);
  noteGain.connect(musicMasterGain);
  oscillator.addEventListener("ended", () => {
    oscillator.disconnect();
    noteGain.disconnect();
  }, { once: true });
  oscillator.start(startTime);
  oscillator.stop(startTime + 0.58);
}

function stopMusic() {
  musicStartPending = false;
  if (musicTimer) {
    window.clearInterval(musicTimer);
    musicTimer = 0;
  }

  if (audioContext && musicMasterGain) {
    musicMasterGain.gain.setTargetAtTime(0, audioContext.currentTime, 0.04);
  }

  musicIsPlaying = false;
  musicNoteIndex = 0;
  updateMusicButton(false, "Birthday music is off.");
}

function updateMusicButton(isPlaying, status, hasError = false) {
  musicToggle.setAttribute("aria-pressed", String(isPlaying));
  musicToggle.setAttribute("aria-label", isPlaying ? "Pause birthday music" : "Play birthday music");
  musicIcon.textContent = hasError ? "!" : isPlaying ? "Ⅱ" : "♫";
  musicToggle.title = hasError ? status : isPlaying ? "Pause birthday music" : "Play birthday music";
  musicStatus.textContent = status;
}

function moveNoButton() {
  const area = choiceArea.getBoundingClientRect();
  const width = noButton.offsetWidth;
  const height = noButton.offsetHeight;
  const baseLeft = area.left + area.width * 0.73 - width / 2;
  const baseTop = area.top + noButton.offsetTop;
  const yesRight = yesButton.getBoundingClientRect().right;
  const minX = Math.max(area.left + 8, yesRight + 12) - baseLeft;
  const maxX = area.right - width - 8 - baseLeft;
  const minY = area.top + 6 - baseTop;
  const maxY = area.bottom - height - 6 - baseTop;

  noButton.style.setProperty("--move-x", `${randomBetween(minX, maxX)}px`);
  noButton.style.setProperty("--move-y", `${randomBetween(minY, maxY)}px`);
}

function randomBetween(minimum, maximum) {
  return minimum + Math.random() * Math.max(0, maximum - minimum);
}

function addAmbientDecoration() {
  if (reduceMotion.matches) return;

  for (let index = 0; index < 18; index += 1) {
    const sparkle = document.createElement("span");
    sparkle.className = "sparkle";
    sparkle.textContent = "✧";
    sparkle.setAttribute("aria-hidden", "true");
    sparkle.style.left = `${Math.random() * 100}%`;
    sparkle.style.top = `${Math.random() * 100}%`;
    sparkle.style.fontSize = `${10 + Math.random() * 12}px`;
    sparkle.style.animationDuration = `${1.6 + Math.random() * 2.5}s`;
    sparkle.style.animationDelay = `${Math.random() * 3}s`;
    ambient.append(sparkle);
  }

  window.setInterval(() => {
    if (document.hidden) return;

    const flower = Math.random() < 0.24;
    const decoration = document.createElement("span");
    decoration.className = flower ? "floaty flower" : "floaty";
    decoration.textContent = flower
      ? (Math.random() > 0.5 ? "✿" : "❀")
      : (Math.random() > 0.25 ? "♥" : "♡");
    decoration.setAttribute("aria-hidden", "true");
    decoration.style.left = `${Math.random() * 100}%`;
    decoration.style.fontSize = `${12 + Math.random() * 19}px`;
    decoration.style.animationDuration = `${7 + Math.random() * 6}s`;
    ambient.append(decoration);
    decoration.addEventListener("animationend", () => decoration.remove(), { once: true });
  }, 750);
}

addAmbientDecoration();
