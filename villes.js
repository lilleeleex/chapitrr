// Villes ouvertes aux inscriptions. La landing (app.js) les reconnaît dans son lien (?ville=auxerre) et parle alors
// de cette ville ; le questionnaire de préparation (newsletter/questionnaire.js) les reconnaît dans le lien personnel
// envoyé par email (&ville=Auxerre). Le nom est celui des candidatures et des éditions de l'admin.
// Ouvrir une ville : l'ajouter ici et dans les choix « Dans quelle ville ? » du formulaire d'inscription (index.html).
window.CHAPITRR_VILLES = [
  { slug: "auxerre", nom: "Auxerre" },
  { slug: "paris", nom: "Paris" }
];

// Ville ouverte désignée par un lien, par sa référence ou par son nom (majuscules et accents ignorés) ; null sinon.
window.chapitrrVille = valeur => {
  const cle = String(valeur || "")
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return window.CHAPITRR_VILLES.find(ville => ville.slug === cle) || null;
};
