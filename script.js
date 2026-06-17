// ============================================================
// CONFIGURAÇÃO DO GOOGLE FORMS
// ============================================================
// Troque os valores abaixo pelos IDs reais do SEU Google Form.
// Veja o passo a passo enviado no chat para descobrir esses IDs.
//
// 1. FORM_ID      -> vem da URL do seu form, entre /d/e/ e /viewform
// 2. ENTRY_NAME    -> entry.XXXXXXXXX do campo "Nome"
// 3. ENTRY_PLACE   -> entry.XXXXXXXXX do campo "Lugar escolhido"
// 4. ENTRY_DATE    -> entry.XXXXXXXXX do campo nativo "Data" (espera YYYY-MM-DD)
// 5. ENTRY_TIME    -> entry.XXXXXXXXX do novo campo de "Horário" (resposta curta)
//                     TROQUE pelo ID real depois de criar esse campo no Forms.
// ============================================================
const GOOGLE_FORM_CONFIG = {
  FORM_ID: "1FAIpQLSdXVFcOjYvhQ2k9CRbH2fRtJY1Fa2mpzb1cBCPnyR_y_ciq-Q",
  ENTRY_NAME: "entry.1570294339",
  ENTRY_PLACE: "entry.291463108",
  ENTRY_DATE: "entry.1580066757",
  ENTRY_TIME: "entry.1537339352",
};

const PERSON_NAME = "Alice";

// ============================================================
// ESTADO
// ============================================================
let chosenPlace = null;
let chosenDateTime = null;
let noClickCount = 0;

// ============================================================
// ELEMENTOS
// ============================================================
const screens = {
  ask: document.getElementById("screen-ask"),
  place: document.getElementById("screen-place"),
  done: document.getElementById("screen-done"),
};

const btnYes = document.getElementById("btnYes");
const btnNo = document.getElementById("btnNo");
const btnRow = document.getElementById("btnRow");
const hintText = document.getElementById("hintText");
const placeOptions = document.getElementById("placeOptions");
const summaryText = document.getElementById("summaryText");

const modalOverlay = document.getElementById("modalOverlay");
const dateInput = document.getElementById("dateInput");
const timeInput = document.getElementById("timeInput");
const dateError = document.getElementById("dateError");
const btnConfirmDate = document.getElementById("btnConfirmDate");

const sendingOverlay = document.getElementById("sendingOverlay");

// ============================================================
// BACKGROUND: gatinhos e coraçõezinhos flutuando
// ============================================================
function initFloaters() {
  const container = document.getElementById("floaters");
  const emojis = ["🐱", "💖", "🐾", "💕", "😻", "✨"];
  const total = window.innerWidth < 480 ? 10 : 16;

  for (let i = 0; i < total; i++) {
    const el = document.createElement("span");
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    el.style.left = Math.random() * 100 + "%";
    el.style.fontSize = (1 + Math.random() * 1.4) + "rem";
    el.style.setProperty("--drift", (Math.random() * 80 - 40) + "px");
    const duration = 14 + Math.random() * 14;
    el.style.animationDuration = duration + "s";
    el.style.animationDelay = (Math.random() * duration) + "s";
    container.appendChild(el);
  }
}
initFloaters();

// ============================================================
// NAVEGAÇÃO ENTRE TELAS
// ============================================================
function showScreen(name) {
  Object.values(screens).forEach((s) => s.removeAttribute("data-active"));
  screens[name].setAttribute("data-active", "true");
}

// ============================================================
// LÓGICA DO BOTÃO "NÃO" FUJÃO
// ============================================================
const noHints = [
  "vai, clica no \"sim\" 👀",
  "tenta de novo 😏",
  "hmm, não foi essa a resposta certa...",
  "o botão não quer ser clicado, parece 🙈",
  "só tem um botão que funciona aqui 😼",
  "desiste, só dá pra clicar no sim 💕",
];

function moveNoButton() {
  const rowRect = btnRow.getBoundingClientRect();
  const noRect = btnNo.getBoundingClientRect();

  const maxX = Math.max(rowRect.width - noRect.width, 0);
  const maxY = Math.max(120, 0); // área vertical de fuga

  const newX = Math.random() * maxX;
  const newY = Math.random() * maxY - maxY / 2;

  btnNo.style.position = "absolute";
  btnNo.style.left = newX + "px";
  btnNo.style.top = newY + "px";

  noClickCount++;
  const hintIndex = Math.min(noClickCount, noHints.length - 1);
  hintText.textContent = noHints[hintIndex];

  // depois de algumas tentativas, o botão "não" vai diminuindo (mais um toque de humor)
  if (noClickCount >= 3) {
    const scale = Math.max(0.5, 1 - noClickCount * 0.08);
    btnNo.style.transform = `scale(${scale})`;
  }
}

// Fuga ao passar o mouse perto (desktop)
btnRow.addEventListener("pointermove", (e) => {
  if (window.matchMedia("(pointer: coarse)").matches) return; // só desktop
  const noRect = btnNo.getBoundingClientRect();
  const dx = e.clientX - (noRect.left + noRect.width / 2);
  const dy = e.clientY - (noRect.top + noRect.height / 2);
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist < 70) {
    moveNoButton();
  }
});

// Fuga ao tocar/clicar (mobile e fallback)
btnNo.addEventListener("click", (e) => {
  e.preventDefault();
  moveNoButton();
});
btnNo.addEventListener("touchstart", (e) => {
  e.preventDefault();
  moveNoButton();
}, { passive: false });

// ============================================================
// BOTÃO "SIM"
// ============================================================
btnYes.addEventListener("click", () => {
  showScreen("place");
});

// ============================================================
// ESCOLHA DO LUGAR -> ABRE MODAL DE DATA
// ============================================================
placeOptions.addEventListener("click", (e) => {
  const card = e.target.closest(".option-card");
  if (!card) return;
  chosenPlace = card.dataset.place;
  openModal();
});

function openModal() {
  // data mínima = hoje
  const today = new Date().toISOString().split("T")[0];
  dateInput.min = today;
  dateInput.value = "";
  timeInput.value = "";
  dateError.textContent = "";
  modalOverlay.setAttribute("data-open", "true");
}

function closeModal() {
  modalOverlay.removeAttribute("data-open");
}

// ============================================================
// CONFIRMAÇÃO DE DATA/HORÁRIO
// ============================================================
btnConfirmDate.addEventListener("click", () => {
  const dateVal = dateInput.value;
  const timeVal = timeInput.value;

  if (!dateVal || !timeVal) {
    dateError.textContent = "preenche a data e o horário, por favor 🥺";
    return;
  }

  const selected = new Date(`${dateVal}T${timeVal}`);
  const now = new Date();

  if (selected < now) {
    dateError.textContent = "escolhe uma data/horário no futuro 😅";
    return;
  }

  dateError.textContent = "";
  chosenDateTime = {
    date: dateVal, // formato YYYY-MM-DD, igual o campo nativo "Data" do Forms espera
    time: timeVal,
    formattedDisplay: formatDateTimeDisplay(dateVal, timeVal), // só para mostrar na tela final
  };

  closeModal();
  submitToGoogleForm();
});

function formatDateTimeDisplay(dateVal, timeVal) {
  const [year, month, day] = dateVal.split("-");
  const dateObj = new Date(`${dateVal}T${timeVal}`);
  const weekday = dateObj.toLocaleDateString("pt-BR", { weekday: "long" });
  return `${day}/${month}/${year} (${weekday}) às ${timeVal}`;
}

// ============================================================
// ENVIO PARA O GOOGLE FORMS
// ============================================================
// Usamos um <form> de verdade enviado para um <iframe> oculto,
// em vez de fetch(). O Google Forms bloqueia (400) envios via
// fetch/XHR que não carregam o formulário antes pela interface,
// mas aceita normalmente um submit de formulário HTML real —
// que é exatamente o que a interface do próprio Forms faz.
function submitToGoogleForm() {
  sendingOverlay.setAttribute("data-open", "true");

  const formActionUrl = `https://docs.google.com/forms/d/e/${GOOGLE_FORM_CONFIG.FORM_ID}/formResponse`;

  // Cria um iframe oculto que vai receber a resposta do POST,
  // sem navegar a página atual para fora do site.
  const iframe = document.createElement("iframe");
  iframe.name = "hidden-form-target";
  iframe.style.display = "none";
  document.body.appendChild(iframe);

  // Cria o formulário real que será enviado.
  const form = document.createElement("form");
  form.action = formActionUrl;
  form.method = "POST";
  form.target = "hidden-form-target";

  function addField(name, value) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.appendChild(input);
  }

  addField(GOOGLE_FORM_CONFIG.ENTRY_NAME, PERSON_NAME);
  addField(GOOGLE_FORM_CONFIG.ENTRY_PLACE, chosenPlace);
  addField(GOOGLE_FORM_CONFIG.ENTRY_DATE, chosenDateTime.date); // YYYY-MM-DD
  addField(GOOGLE_FORM_CONFIG.ENTRY_TIME, chosenDateTime.time); // HH:MM

  document.body.appendChild(form);
  form.submit();

  // Não há como saber com certeza se o Forms aceitou (o iframe
  // bloqueia leitura cross-origin), então seguimos o fluxo após
  // um tempo curto, dando margem para o envio ser processado.
  setTimeout(() => {
    sendingOverlay.removeAttribute("data-open");
    showFinalScreen();
    form.remove();
    iframe.remove();
  }, 1200);
}

function showFinalScreen() {
  summaryText.textContent = `${chosenPlace} • ${chosenDateTime.formattedDisplay}`;
  showScreen("done");
}
