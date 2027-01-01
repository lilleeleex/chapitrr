// Quiz → inscription (réception directe) → question sur l'offre → merci.
// Les réponses du quiz partent avec l'inscription, comme la ville : donnée par le lien (?ville=paris), sinon
// demandée dans le formulaire.

const questions = [
  {
    id: "role",
    label: "À table",
    title: "À table, vous êtes plutôt du genre à…",
    hint: "Une bonne table, c’est un mélange de rôles.",
    options: [
      { value: "lance", label: "Lancer les sujets" },
      { value: "questionne", label: "Poser mille questions" },
      { value: "ecoute", label: "Écouter… puis placer LA phrase" },
      { value: "fait-rire", label: "Faire rire toute la tablée" }
    ]
  },
  {
    id: "ambiance",
    label: "La soirée idéale",
    title: "Votre soirée idéale à quatre, c’est…",
    hint: "Pour réunir des gens qui ont envie de la même soirée.",
    options: [
      { value: "debat", label: "Refaire le monde jusqu’à pas d’heure" },
      { value: "confidences", label: "Des confidences, des vraies" },
      { value: "fous-rires", label: "Des fous rires en série" },
      { value: "decouverte", label: "Découvrir des univers loin du mien" }
    ]
  },
  {
    id: "affinites",
    label: "En commun",
    title: "Avec les trois autres, vous aimeriez partager…",
    hint: "Répondez spontanément.",
    options: [
      { value: "humour", label: "Le même humour" },
      { value: "valeurs", label: "Les mêmes valeurs" },
      { value: "passions", label: "Les mêmes passions" },
      { value: "surprise", label: "Pas grand-chose : surprenez-moi" }
    ]
  },
  {
    id: "lecture",
    label: "La lecture",
    title: "100 pages en 10 jours, pour vous c’est…",
    hint: "Soyez honnête, c’est entre nous.",
    options: [
      { value: "formalite", label: "Une formalité : je dévore" },
      { value: "faisable", label: "Faisable : je lis de temps en temps" },
      { value: "petit-defi", label: "Un petit défi : je lis rarement" },
      { value: "vrai-defi", label: "Un vrai défi… et c’est ce qui me tente" }
    ]
  }
];

const $ = id => document.getElementById(id);
// Étapes du parcours, signalées à analytics.js (mesure d'audience)
const signal = (name, detail) => document.dispatchEvent(new CustomEvent(`chapitrr:${name}`, { detail }));
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const card = $("quizCard");
const stage = $("quizStage");
const count = $("quizCount");
const dots = document.querySelectorAll(".dots li");
const hint = $("quizHint");
const nextBtn = $("quizNext");
const footer = $("quizFooter");
const done = $("quizDone");
const answersList = $("quizAnswers");

let current = 0;
let selected = null;
let answers = [];

function renderQuestion() {
  const q = questions[current];
  selected = null;
  nextBtn.disabled = true;
  nextBtn.firstChild.textContent = current === questions.length - 1 ? "Voir mes réponses " : "Continuer ";
  count.textContent = `Question ${current + 1} sur ${questions.length}`;
  dots.forEach((dot, i) => dot.classList.toggle("is-on", i <= current));
  hint.textContent = q.hint;

  stage.innerHTML = `
    <p class="q-kicker hand">${String(current + 1).padStart(2, "0")} · ${q.label}</p>
    <h3 class="q-title" tabindex="-1">${q.title}</h3>
    <div class="options" role="group" aria-label="Réponses possibles">
      ${q.options.map((option, i) => `
        <button class="option" type="button" data-quiz-option data-index="${i}" aria-pressed="false">${option.label}</button>
      `).join("")}
    </div>
  `;
}

function showSummary() {
  count.textContent = "Terminé !";
  dots.forEach(dot => dot.classList.add("is-on"));
  answersList.innerHTML = answers.map((a, i) => `
    <li><span class="a-label">${questions[i].label}</span><span class="a-value">${a.answer}</span></li>
  `).join("");
  stage.hidden = true;
  footer.hidden = true;
  done.hidden = false;
  done.focus({ preventScroll: true });
  card.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

stage.addEventListener("click", event => {
  const option = event.target.closest("[data-quiz-option]");
  if (!option) return;
  stage.querySelectorAll("[data-quiz-option]").forEach(btn => {
    btn.setAttribute("aria-pressed", String(btn === option));
  });
  selected = Number(option.dataset.index);
  nextBtn.disabled = false;
  signal("quiz-started");
});

nextBtn.addEventListener("click", () => {
  if (selected === null) return;
  const q = questions[current];
  const option = q.options[selected];
  answers[current] = { id: q.id, answer: option.label, value: option.value };
  signal("quiz-answered", { questionNumber: current + 1 });

  if (current < questions.length - 1) {
    current += 1;
    renderQuestion();
    stage.querySelector(".q-title").focus({ preventScroll: true });
    return;
  }
  showSummary();
  signal("quiz-completed");
});

$("quizRestart").addEventListener("click", () => {
  current = 0;
  answers = [];
  done.hidden = true;
  stage.hidden = false;
  footer.hidden = false;
  renderQuestion();
  stage.querySelector(".q-title").focus({ preventScroll: true });
});

// Envoi à la fonction Edge de réception, en deux temps reliés par candidature_id :
// l'inscription (type = "candidature"), puis la réponse à la question sur l'offre (type = "prix").
const form = $("signupForm");
const pricePanel = $("pricePanel");
const thanksPanel = $("thanksPanel");
const formError = $("signupError");
const priceError = $("priceError");
const priceButtons = [...pricePanel.querySelectorAll("[data-prix-reponse]")];
const submitBtn = form.querySelector('[type="submit"]');
const submitLabel = submitBtn.querySelector(".btn-label");
const submitText = submitLabel.textContent;

// Réception directe : une fonction Edge, locale en dev et projet hébergé en prod. L'attribut action
// porte l'adresse de production (utile sans JavaScript) ; en local, on vise l'instance Supabase locale.
const RECEPTION_URL = ["localhost", "127.0.0.1"].includes(window.location.hostname)
  ? "http://127.0.0.1:55321/functions/v1/recevoir-formulaire"
  : form.action;
form.action = RECEPTION_URL;

const LANDING_VERSION = "v4"; // permet de comparer plusieurs versions de la landing (v3 : la ville ; v4 : l’offre et la table dès le haut)
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
let candidate = null;

// Provenance (attribution marketing) : la première et la dernière visite identifiables (utm_source non vide) partent avec
// l'inscription (first_touch_*, last_touch_*), en plus des utm_* de la page. Les quatre champs d'une visite restent
// groupés. Elles sont gardées 90 jours dans ce navigateur (clé chapitrr_attribution : les seules valeurs de campagne, sans
// identifiant ni historique), puis effacées après l'inscription. Sans stockage, l'adresse de la page suffit.
// Réversible : avec ATTRIBUTION_MEMOIRE = false, plus rien n'est écrit dans le navigateur (la clé est effacée) et seule
// l'adresse de la page compte. Voir « Provenance des candidatures » dans le README de l'admin.
const ATTRIBUTION_MEMOIRE = true;
const ATTRIBUTION_CLE = "chapitrr_attribution";
const ATTRIBUTION_DUREE = 90 * 24 * 60 * 60 * 1000;
const ATTRIBUTION_CHAMPS = ["source", "medium", "campaign", "content"];
const ATTRIBUTION_MAX = 200; // la base refuse au-delà : une valeur plus longue est coupée ici

function blocAttribution(lire) {
  const bloc = {};
  ATTRIBUTION_CHAMPS.forEach(champ => {
    const valeur = String(lire(champ) ?? "").trim().slice(0, ATTRIBUTION_MAX);
    if (valeur) bloc[champ] = valeur;
  });
  return bloc.source ? bloc : null;
}

// Une visite gardée : son bloc, et sa date (au-delà de 90 jours, elle est oubliée).
function visiteGardee(saved) {
  if (!saved || typeof saved !== "object" || !(Date.now() - Number(saved.date) < ATTRIBUTION_DUREE)) return null;
  const bloc = blocAttribution(champ => saved[champ]);
  return bloc ? { ...bloc, date: Number(saved.date) } : null;
}

function lireAttribution() {
  try {
    if (!ATTRIBUTION_MEMOIRE) {
      localStorage.removeItem(ATTRIBUTION_CLE);
      return { first: null, last: null };
    }
    const saved = JSON.parse(localStorage.getItem(ATTRIBUTION_CLE)) || {};
    return { first: visiteGardee(saved.first), last: visiteGardee(saved.last) };
  } catch (error) {
    return { first: null, last: null }; // stockage indisponible ou illisible : l'adresse de la page suffit
  }
}

function ecrireAttribution(valeur) {
  if (!ATTRIBUTION_MEMOIRE) return;
  try {
    if (valeur) localStorage.setItem(ATTRIBUTION_CLE, JSON.stringify(valeur));
    else localStorage.removeItem(ATTRIBUTION_CLE);
  } catch (error) {
    // stockage indisponible : l'attribution reste en mémoire pour cette page
  }
}

// Visite identifiable : elle devient la dernière, et la première s'il n'y en a pas encore. Sinon, rien ne change.
let attribution = lireAttribution();
const visiteCourante = blocAttribution(champ => new URLSearchParams(window.location.search).get(`utm_${champ}`));
if (visiteCourante) {
  const visite = { ...visiteCourante, date: Date.now() };
  attribution = { first: attribution.first || visite, last: visite };
}
// Réécrite à chaque passage : une visite de plus de 90 jours ou illisible disparaît aussi du navigateur.
ecrireAttribution(attribution.first || attribution.last ? attribution : null);

// Ville (villes.js) : le lien la donne (?ville=auxerre), et la question du formulaire est alors remplacée par
// « Pas à Auxerre ? », qui la fait réapparaître. Sans ville dans le lien, ou avec une ville qui n'est pas ouverte, la
// question est posée. Les textes marqués data-ville-* parlent de la ville choisie ; sans ville, ils gardent ceux de la
// page (Auxerre et Paris).
const villeChamp = $("villeChamp");
const villeChoisie = $("villeChoisie");
const villeRadios = [...form.querySelectorAll('input[name="ville"]')];
const VILLE_TEXTES = {
  nom: ville => ville.nom,
  a: ville => `à ${ville.nom}`,
  titre: ville => ` à ${ville.nom}`
};

function afficherVille(ville) {
  Object.entries(VILLE_TEXTES).forEach(([cle, texte]) => {
    document.querySelectorAll(`[data-ville-${cle}]`).forEach(el => {
      if (el.dataset.villeDefaut === undefined) el.dataset.villeDefaut = el.textContent;
      el.textContent = ville ? texte(ville) : el.dataset.villeDefaut;
    });
  });
}

const villeCochee = () => window.chapitrrVille(villeRadios.find(radio => radio.checked)?.value);
const villeDuLien = window.chapitrrVille(new URLSearchParams(window.location.search).get("ville"));
if (villeDuLien) {
  villeRadios.forEach(radio => { radio.checked = window.chapitrrVille(radio.value) === villeDuLien; });
}
// Une ville de villes.js sans choix dans le formulaire reste demandée : un champ requis ne peut pas être masqué.
if (villeCochee()) {
  villeChamp.hidden = true;
  villeChoisie.hidden = false;
}
afficherVille(villeCochee());
villeRadios.forEach(radio => radio.addEventListener("change", () => afficherVille(villeCochee())));
$("villeChanger").addEventListener("click", () => {
  villeChoisie.hidden = true;
  villeChamp.hidden = false;
  (villeRadios.find(radio => radio.checked) || villeRadios[0]).focus();
});

const newCandidatureId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

function buildCandidature(id) {
  const data = new FormData(form);
  const prenom = form.elements.prenom.value.trim();
  data.set("prenom", prenom);
  data.set("email", form.elements.email.value.trim());
  data.append("candidature_id", id);

  const answered = answers.filter(Boolean);
  let quizStatus = "non fait";
  if (answered.length === questions.length) quizStatus = "complet";
  else if (answered.length > 0) quizStatus = "partiel";
  data.append("quiz_statut", quizStatus);
  answered.forEach(a => data.append(`quiz_${a.id}`, a.value));

  data.append("landing", LANDING_VERSION);
  const params = new URLSearchParams(window.location.search);
  UTM_KEYS.forEach(key => {
    const value = params.get(key);
    if (value) data.append(key, value);
  });
  [["first_touch_", attribution.first], ["last_touch_", attribution.last]].forEach(([prefixe, visite]) => {
    if (!visite) return;
    ATTRIBUTION_CHAMPS.forEach(champ => {
      if (visite[champ]) data.append(`${prefixe}${champ}`, visite[champ]);
    });
  });

  data.append("_subject", `Nouvelle inscription : ${prenom}`);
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

// fetch lève une TypeError quand le réseau ne répond pas ; les autres erreurs viennent de la réception
const errorText = (error, what) => error instanceof TypeError
  ? `Oups, ${what} n’est pas partie. Vérifiez votre connexion et réessayez.`
  : `Oups, ${what} n’est pas partie. Réessayez dans un instant.`;

// Refus de la réception : une adresse e-mail, une seule candidature. Rien n'est enregistré.
const EMAIL_DEJA_INSCRIT = "email déjà inscrit";
const DEJA_INSCRIT_TEXTE = "Cette adresse e-mail est déjà inscrite. Une question ? Écrivez à contact@chapitrr.fr.";

function showPanel(panel) {
  document.querySelectorAll(".js-prenom").forEach(el => { el.textContent = candidate.prenom; });
  form.hidden = true;
  pricePanel.hidden = panel !== pricePanel;
  thanksPanel.hidden = panel !== thanksPanel;
  panel.focus();
}

function setSending(sending) {
  submitBtn.disabled = sending;
  submitBtn.setAttribute("aria-busy", String(sending));
  submitLabel.textContent = sending ? "Envoi en cours…" : submitText;
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  formError.hidden = true;
  setSending(true);
  const id = newCandidatureId();
  const data = buildCandidature(id);

  try {
    await sendToReception(data);
  } catch (error) {
    console.error("Inscription non envoyée :", error);
    formError.textContent = error.message === EMAIL_DEJA_INSCRIT
      ? DEJA_INSCRIT_TEXTE
      : errorText(error, "votre inscription");
    formError.hidden = false;
    setSending(false);
    return;
  }

  candidate = { id, prenom: data.get("prenom"), email: data.get("email"), formule: data.get("formule") };
  // L'attribution est désormais celle de la candidature : le navigateur l'oublie.
  ecrireAttribution(null);
  signal("signup-completed");
  showPanel(pricePanel);
});

priceButtons.forEach(button => button.addEventListener("click", async () => {
  const prix = pricePanel.dataset.prix;
  priceError.hidden = true;
  priceButtons.forEach(b => {
    b.setAttribute("aria-pressed", String(b === button));
    b.disabled = true;
  });

  const data = new FormData();
  data.append("type", "prix");
  data.append("prenom", candidate.prenom);
  data.append("email", candidate.email);
  data.append("candidature_id", candidate.id);
  data.append("formule", candidate.formule);
  data.append("prix_teste", prix);
  data.append("prix_reponse", button.dataset.prixReponse);
  data.append("landing", LANDING_VERSION);
  data.append("_subject", `${pricePanel.dataset.offre} : ${candidate.prenom} a répondu « ${button.textContent.trim()} »`);

  try {
    await sendToReception(data);
  } catch (error) {
    console.error("Réponse prix non envoyée :", error);
    priceError.textContent = errorText(error, "votre réponse");
    priceError.hidden = false;
    priceButtons.forEach(b => { b.disabled = false; });
    return;
  }

  showPanel(thanksPanel);
}));

// Surligneur et cercles dessinés à l'entrée dans l'écran
const drawables = document.querySelectorAll("mark, [data-draw]");
if (!reduceMotion && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-drawn");
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -12% 0px" });
  drawables.forEach(el => observer.observe(el));
} else {
  drawables.forEach(el => el.classList.add("is-drawn"));
}

// Slider du hero : défile seul pendant deux tours, s'arrête dès que l'utilisateur prend la main.
const slider = $("heroSlider");
const slides = [...slider.querySelectorAll(".polaroid")];
const sliderDots = [...document.querySelectorAll(".slider-dot")];
let activeSlide = slides.findIndex(slide => slide.dataset.pos === "0"); // la table, comme dans la publicité
let sliderTimer = null;
let sliderTicks = 0;
let userTookOver = false;

function showSlide(index) {
  if (index === activeSlide) return;
  const leaving = slides[activeSlide];
  if (!reduceMotion) {
    leaving.classList.remove("is-tossed");
    leaving.getBoundingClientRect(); // force un reflow pour relancer l'animation si on clique vite
    leaving.classList.add("is-tossed");
  }
  activeSlide = index;
  slides.forEach((slide, i) => {
    const pos = (i - activeSlide + slides.length) % slides.length;
    slide.dataset.pos = pos;
    slide.setAttribute("aria-hidden", String(pos !== 0));
  });
  sliderDots.forEach((dot, i) => dot.setAttribute("aria-pressed", String(i === activeSlide)));
}

const nextSlide = () => showSlide((activeSlide + 1) % slides.length);
const stopSlider = () => { clearInterval(sliderTimer); sliderTimer = null; };
const startSlider = () => {
  if (reduceMotion || userTookOver || sliderTimer || sliderTicks >= slides.length * 2) return;
  sliderTimer = setInterval(() => {
    nextSlide();
    sliderTicks += 1;
    if (sliderTicks >= slides.length * 2) stopSlider();
  }, 4000);
};
const takeOver = () => { userTookOver = true; stopSlider(); };

slides.forEach(slide => slide.addEventListener("animationend", () => slide.classList.remove("is-tossed")));
sliderDots.forEach((dot, i) => dot.addEventListener("click", () => { takeOver(); showSlide(i); }));
slider.addEventListener("click", () => { takeOver(); nextSlide(); });
[slider, ...sliderDots].forEach(el => {
  el.addEventListener("mouseenter", stopSlider);
  el.addEventListener("mouseleave", startSlider);
  el.addEventListener("focus", stopSlider);
  el.addEventListener("blur", startSlider);
});
startSlider();

const nav = $("nav");
const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

renderQuestion();
