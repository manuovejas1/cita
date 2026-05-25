const PLANS = {
  escape: {
    title: "Sala de escape + cena",
    detail:
      "Primero nos metemos en una sala de escape a resolver acertijos (y probablemente discutir amablemente sobre pistas). Después, cena para celebrar que salimos vivos o para recuperarnos del estrés.",
  },
  bar: {
    title: "Algún barcito",
    detail:
      "Un bar con buena onda: algo para tomar, charla tranquila y el ambiente justo para pasarla bien sin apuro.",
  },
  casa: {
    title: "Cena en casa + juego",
    detail:
      "Cena en casa (yo me encargo de la cocina, vos del aplauso opcional) y después un juego de mesa o de cartas. Cero filas, máximo confort.",
  },
  bowling: {
    title: "Bowling / pool + picadita",
    detail:
      "Bowling o pool según lo que haya disponible, con picadita para el medio tiempo. Competencia amistosa incluida; victoria tuya casi segura.",
  },
};

const steps = document.querySelectorAll(".step");
const btnYes = document.getElementById("btn-yes");
const btnNo = document.getElementById("btn-no");
const buttonsArea = document.getElementById("buttons-area");
const hintNo = document.getElementById("hint-no");
const optionsForm = document.getElementById("options-form");
const btnContinue = document.getElementById("btn-continue");
const confirmDetail = document.getElementById("confirm-detail");
const sentNote = document.getElementById("sent-note");

let noAttempts = 0;

function showStep(n) {
  steps.forEach((s) => {
    s.classList.toggle("step-active", Number(s.dataset.step) === n);
  });
}

function moveNoButton() {
  const area = buttonsArea.getBoundingClientRect();
  const btn = btnNo.getBoundingClientRect();
  const padding = 12;
  const maxX = area.width - btn.width - padding;
  const maxY = area.height - btn.height - padding;

  const x = padding + Math.random() * Math.max(maxX, padding);
  const y = padding + Math.random() * Math.max(maxY, padding);

  btnNo.style.position = "absolute";
  btnNo.style.left = `${x}px`;
  btnNo.style.top = `${y}px`;
  btnNo.style.transition = "left 0.12s ease, top 0.12s ease";
}

function fleeNo(e) {
  noAttempts += 1;
  if (noAttempts >= 2) hintNo.hidden = false;

  const phrases = ["¡Uh, casi!", "Nope", "¿En serio?", "Imposible 😌", "Probá de nuevo..."];
  btnNo.textContent = phrases[Math.min(noAttempts - 1, phrases.length - 1)];

  moveNoButton();
  e?.preventDefault?.();
}

btnNo.addEventListener("mouseenter", fleeNo);
btnNo.addEventListener("touchstart", (e) => {
  e.preventDefault();
  fleeNo(e);
}, { passive: false });

btnNo.addEventListener("click", (e) => {
  e.preventDefault();
  fleeNo(e);
});

btnYes.addEventListener("click", () => {
  fireConfetti();
  showStep(2);
});

optionsForm.querySelectorAll('input[name="plan"]').forEach((radio) => {
  radio.addEventListener("change", () => {
    btnContinue.disabled = false;
  });
});

btnContinue.addEventListener("click", async () => {
  const selected = optionsForm.querySelector('input[name="plan"]:checked');
  if (!selected) return;

  const plan = PLANS[selected.value];
  confirmDetail.innerHTML = `
    <h3>${plan.title}</h3>
    <p>${plan.detail}</p>
  `;

  showStep(3);
  fireConfetti();

  try {
    const res = await fetch("/api/notify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        plan: selected.value,
        planTitle: plan.title,
        planDetail: plan.detail,
        date: "viernes 29 de mayo",
        time: "20:00",
        pickup: "por su hogar",
      }),
    });

    if (res.ok) {
      sentNote.hidden = false;
    }
  } catch {
    // La cita sigue confirmada aunque falle el aviso
  }
});

// Confetti simple
const canvas = document.getElementById("confetti");
const ctx = canvas.getContext("2d");
let particles = [];
let animating = false;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function fireConfetti() {
  const colors = ["#e84a7a", "#ff9ec4", "#ffd700", "#2d9d6e", "#fff"];
  particles = Array.from({ length: 120 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * 80,
    vx: (Math.random() - 0.5) * 4,
    vy: 2 + Math.random() * 4,
    size: 4 + Math.random() * 6,
    color: colors[Math.floor(Math.random() * colors.length)],
    rot: Math.random() * 360,
    vr: (Math.random() - 0.5) * 8,
  }));

  if (!animating) {
    animating = true;
    tick();
  }
}

function tick() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles = particles.filter((p) => p.y < canvas.height + 20);

  particles.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.08;
    p.rot += p.vr;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rot * Math.PI) / 180);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
    ctx.restore();
  });

  if (particles.length > 0) {
    requestAnimationFrame(tick);
  } else {
    animating = false;
  }
}
