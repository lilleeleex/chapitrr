// Questionnaire de satisfaction, envoyé par e-mail aux convives d'une table tenue (le lendemain de la rencontre).
// Lien personnel : ?id=<identifiant de la candidature>&prenom=<prénom>&table=<identifiant de la table> (prénom facultatif).
// Sans id ni table, la page n'affiche qu'un message : seul le lien personnel relie l'avis à une personne et à sa table,
// et la base refuse une table où la personne n'était pas, ou qui ne s'est pas encore tenue.
// Envoi à la fonction Edge de réception, avec des champs à plat. Même déroulé, question par question, que le
// questionnaire de préparation (questionnaire.js).

const form = document.getElementById("qnForm");
const thanks = document.getElementById("qnThanks");
const sansLien = document.getElementById("qnSansLien");
const formError = document.getElementById("qnFormError");
const submitWrap = form.querySelector(".qn-submit");
const submitBtn = form.querySelector('[type="submit"]');
const submitLabel = submitBtn.querySelector(".btn-label");
const submitText = submitLabel.textContent;
const backBtn = document.getElementById("qnBack");
const nextBtn = document.getElementById("qnNext");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Réception directe : une fonction Edge, locale en dev et projet hébergé en prod. L'attribut action
// porte l'adresse de production ; en local, on vise l'instance Supabase locale.
const RECEPTION_URL = ["localhost", "127.0.0.1"].includes(window.location.hostname)
  ? "http://127.0.0.1:55321/functions/v1/recevoir-formulaire"
  : form.action;
form.action = RECEPTION_URL;
// Refus de la base pour un lien qui ne mène à aucune table passée de la personne (public.recevoir_formulaire).
const LIEN_INCONNU = "lien personnel inconnu";

const params = new URLSearchParams(window.location.search);
const participant = (params.get("id") || "").trim().slice(0, 100);
const prenom = (params.get("prenom") || "").trim().slice(0, 40);
const table = (params.get("table") || "").trim().toLowerCase();
const tableValide = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(table);

// La validation est gérée ici, question par question (sans JavaScript, celle du navigateur s'applique)
form.noValidate = true;

const progress = document.querySelector(".qn-progress");
const progressFill = progress.querySelector(".qn-progress-fill");
function updateProgress() {
  if (form.hidden || !steps.length) return;
  const ratio = (index + 1) / steps.length;
  progressFill.style.transform = `scaleX(${ratio})`;
  const value = String(Math.round(ratio * 100));
  if (progress.getAttribute("aria-valuenow") !== value) progress.setAttribute("aria-valuenow", value);
}

if (participant && tableValide) {
  document.getElementById("qnParticipant").value = participant;
  document.getElementById("qnTable").value = table;
} else {
  // Sans lien personnel complet, l'avis ne serait relié à aucune table : la base le refuse.
  form.hidden = true;
  progress.hidden = true;
  sansLien.hidden = false;
}
if (prenom) {
  document.getElementById("qnHello").textContent = `Merci d’avoir partagé cette table, ${prenom} !`;
  thanks.querySelector(".js-prenom").textContent = `, ${prenom}`;
}

function setError(block, message) {
  const error = block.querySelector(".qn-error");
  if (!error) return; // question facultative (un mot pour la suite)
  block.classList.toggle("is-invalid", Boolean(message));
  error.textContent = message;
  error.hidden = !message;
}

form.addEventListener("change", () => {
  form.querySelectorAll(".qn-q.is-invalid").forEach(block => setError(block, errorFor(block)));
});

function errorFor(block) {
  if (block.hasAttribute("data-required") && !block.querySelector("input:checked")) return "Choisis une réponse.";
  return "";
}

// Une question à la fois. Retour libre. Continuer seulement si la question affichée a déjà une réponse.
// La dernière (un mot pour la suite) est facultative.
const steps = [...form.querySelectorAll(".qn-q")].filter(step => !step.hidden);
let index = 0;
document.querySelector(".qn").classList.add("is-wizard");

function makeGhost(previous, direction) {
  document.querySelector(".qn-ghost")?.remove();
  const ghost = previous.cloneNode(true);
  ghost.classList.remove("is-arriving", "is-from-back");
  ghost.classList.add("qn-ghost");
  if (direction < 0) ghost.classList.add("is-from-back");
  ghost.setAttribute("aria-hidden", "true");
  ghost.removeAttribute("id");
  ghost.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
  ghost.querySelectorAll("input, textarea, button, select").forEach(node => {
    node.disabled = true;
    node.removeAttribute("name");
  });
  return ghost;
}

function placeGhost(ghost, step) {
  form.appendChild(ghost);
  ghost.style.top = `${step.offsetTop}px`;
  ghost.style.left = `${step.offsetLeft}px`;
  ghost.style.width = `${step.offsetWidth}px`;
  ghost.addEventListener("animationend", event => {
    if (event.target !== ghost) return;
    ghost.remove();
  });
  window.setTimeout(() => ghost.remove(), 700);
}

function renderStep(direction) {
  const step = steps[index];
  const previous = direction && !reduceMotion
    ? steps.find(item => !item.hidden && item !== step)
    : null;
  const ghost = previous ? makeGhost(previous, direction) : null;
  const last = index === steps.length - 1;
  steps.forEach((item, i) => { item.hidden = i !== index; });
  step.classList.remove("is-arriving", "is-from-back");
  if (ghost) placeGhost(ghost, step);
  if (direction && !reduceMotion) {
    void step.offsetWidth;
    step.classList.add("is-arriving");
    if (direction < 0) step.classList.add("is-from-back");
  }
  submitWrap.classList.toggle("is-last", last);
  backBtn.hidden = index === 0;
  const ready = !errorFor(step);
  nextBtn.disabled = !ready;
  submitBtn.disabled = !ready;
  updateProgress();
  if (!direction) return;
  step.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  const field = step.querySelector("input:not(:disabled), textarea");
  if (field) field.focus({ preventScroll: true });
}

function goNext() {
  const message = errorFor(steps[index]);
  setError(steps[index], message);
  if (message || index >= steps.length - 1) return;
  index += 1;
  renderStep(1);
}

function goBack() {
  if (index === 0) return;
  index -= 1;
  renderStep(-1);
}

backBtn.addEventListener("click", goBack);
nextBtn.addEventListener("click", goNext);
form.addEventListener("change", () => {
  const ready = !errorFor(steps[index]);
  nextBtn.disabled = !ready;
  submitBtn.disabled = !ready;
});
renderStep(false);

// Renvoie la première question sans réponse, dans l'ordre de la page
function validate() {
  let firstInvalid = null;
  form.querySelectorAll(".qn-q").forEach(block => {
    const message = errorFor(block);
    setError(block, message);
    if (message && !firstInvalid) firstInvalid = block;
  });
  return firstInvalid;
}

function buildAnswers() {
  const raw = new FormData(form);
  const data = new FormData();
  data.append("type", "satisfaction");
  data.append("participant", participant);
  data.append("table", table);
  if (prenom) data.append("prenom", prenom);
  ["note", "livre", "recommandation", "prochaine_table", "avec_qui"].forEach(name => data.append(name, raw.get(name)));
  data.append("mot", String(raw.get("mot") || "").trim());
  data.append("_gotcha", raw.get("_gotcha") || "");
  return data;
}

async function sendToReception(data) {
  const response = await fetch(RECEPTION_URL, {
    method: "POST",
    body: data,
    headers: { Accept: "application/json" }
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `HTTP ${response.status}`);
  }
}

function setSending(sending) {
  submitBtn.disabled = sending;
  submitBtn.setAttribute("aria-busy", String(sending));
  submitLabel.textContent = sending ? "Envoi en cours…" : submitText;
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  formError.hidden = true;
  if (index < steps.length - 1) {
    goNext();
    return;
  }

  const invalid = validate();
  if (invalid) {
    const target = steps.indexOf(invalid);
    const direction = Math.sign(target - index) || 1;
    index = target;
    renderStep(direction);
    setError(invalid, errorFor(invalid));
    return;
  }

  setSending(true);
  try {
    await sendToReception(buildAnswers());
  } catch (error) {
    console.error("Avis non envoyé :", error);
    // fetch lève une TypeError quand le réseau ne répond pas ; les autres erreurs viennent de la réception
    if (error instanceof TypeError) {
      formError.textContent = "Oups, ton avis n’est pas parti. Vérifie ta connexion et réessaie.";
    } else if (error.message === LIEN_INCONNU) {
      formError.textContent = "Ce lien ne correspond à aucune de tes tables passées. Ouvre le lien reçu par e-mail, "
        + "ou écris-moi à contact@chapitrr.fr.";
    } else {
      formError.textContent = "Oups, ton avis n’est pas parti. Réessaie dans un instant.";
    }
    formError.hidden = false;
    setSending(false);
    return;
  }

  form.hidden = true;
  progress.hidden = true;
  thanks.hidden = false;
  thanks.focus({ preventScroll: true });
  thanks.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
});
