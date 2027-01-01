# chapitrr. — landing page

Landing page de recrutement de chapitrr., ville par ville (Auxerre et Paris pour l'instant) : 4 personnes, 1 livre, 10 jours, puis 1 dîner ou 1 verre au choix.

Site statique, sans framework ni étape de build :

| Fichier | Rôle |
|---|---|
| `index.html` | La landing |
| `confidentialite.html` | La politique de confidentialité |
| `faq.html` | Les questions fréquentes |
| `styles.css` | Les styles des trois pages |
| `app.js` | Quiz, slider, ville, envoi des inscriptions à la fonction de réception |
| `villes.js` | Les villes ouvertes, reconnues dans les liens de la landing et du questionnaire (voir « La ville ») |
| `analytics.js` | Bandeau de consentement et mesure d'audience PostHog |
| `partage.png` | L’image affichée quand le lien est partagé (1200 × 630) |
| `newsletter/` | Questionnaire de préparation envoyé par email aux inscrits (voir plus bas) |

## Mise en production

Sur l'hébergement, n'envoie **que ces fichiers et le dossier `newsletter/`** (qui charge `../villes.js`). Ni `README.md` ni le dossier `.git` : ils seraient lisibles par tout le monde (stratégie de prix, questions du test, historique). N'envoie pas non plus le dossier `admin/` : il contient les emails des inscrits en clair et ne sert qu'en local.

## Design

- **La formule dans le hero** : « 4 personnes + 1 livre + 10 jours = 1 dîner ou verre », en très gros.
- **Typo détendue** : Fraunces en version « soft » et « wonky » pour les titres, Caveat (manuscrite) pour les notes dans la marge, Figtree pour le texte.
- **L'essentiel est surligné**, comme dans un livre annoté : surligneur jaune, cercles et flèches dessinés à la main, post-it « Inscriptions ouvertes » avec la ville.
- **Le parcours** : hero → comment ça marche (4 étapes) → l'idée → quiz → inscription → « Vous hésitez ? » (cinq questions reprises de `faq.html` : changer un texte aux deux endroits). Le bouton « Participer » est présent dans la barre du haut, le hero, après les étapes, à la fin du quiz et après les questions.
- **Le premier écran sur téléphone** : titre, formule, bouton, offre (« Première table offerte »), puis la photo de la table, comme dans la publicité. Le bandeau de consentement y est compact pour ne pas recouvrir le bouton.
- **La FAQ** (page à part `faq.html`, pour ne pas allonger la landing ; liens « FAQ » dans la barre du haut et le pied de page de la landing, bouton « Rejoindre une table » vers `index.html#inscription`) : dix questions pratiques (lecture, prix, choix du livre, livraison, retour du livre dans la box chapitrr. du lieu de rencontre, composition des tables, rencontre amoureuse ou amicale, date et lieu, empêchement, données). Des cartes `<details>` natives : sans JavaScript, accessibles au clavier, plusieurs ouvertes à la fois, ouverture animée là où le navigateur sait animer `::details-content` (sinon ouverture directe). Comme `confidentialite.html`, la page ne charge aucun script : ni PostHog ni bandeau de consentement. Le prix des tables suivantes n'y figure pas tant qu'il est en test.
- **Des questions pensées pour le test** : chaque question du quiz et du formulaire alimente une couche du matching ou une hypothèse à valider (voir plus bas).

## Ce que mesurent les questions

| Question | Ce qu'elle mesure | À quoi ça sert |
|---|---|---|
| Quiz 1 — « À table, vous êtes plutôt du genre à… » | Le rôle dans un groupe : lancer les sujets, questionner, écouter, faire rire | Couche 2 (groupe) : éviter quatre bavards ou quatre silencieux à la même table |
| Quiz 2 — « Votre soirée idéale à quatre, c'est… » | L'ambiance recherchée : débat, confidences, fous rires, découverte | Couche 2 (groupe) : réunir des gens qui veulent la même soirée |
| Quiz 3 — « Avec les trois autres, vous aimeriez partager… » | Ce qui crée l'affinité (humour, valeurs, passions) ou l'envie d'être surpris | Couche 1 (A ↔ B) : sur quoi pondérer la compatibilité individuelle |
| Quiz 4 — « 100 pages en 10 jours, pour vous c'est… » | L'habitude de lecture et la perception de l'effort | Test du concept (la lecture fait-elle peur ?) et tables où tout le monde aura lu |
| Formulaire — « Dans quelle ville ? » | La ville, sauf quand le lien la donne | Les tables se composent ville par ville ; mesure la demande de chaque ville |
| Formulaire — « Qu'est-ce que vous venez chercher autour de la table ? » | Amour, amitié, les deux, ou juste une belle soirée | Test du positionnement (dating ou social ?) et dimension dating |
| Formulaire — « Vous êtes… » | Le genre | Ratio femmes / hommes réel des inscrits : la parité 2F/2H est-elle tenable ? |

## Lancer en local

```bash
python3 -m http.server 8080
```

Puis ouvre `http://localhost:8080`.

## La ville

chapitrr. réunit des tables ville par ville. Les villes ouvertes sont dans `villes.js` (référence et nom) et dans les choix « Dans quelle ville ? » du formulaire (`index.html`) : pour ouvrir une ville, ajoute-la aux deux endroits. La base ne vérifie que la forme du champ : pas de migration à prévoir.

- **Lien avec une ville** (`?ville=paris`, pour une publicité ou un QR code ; se combine avec les `utm_*`) : la question est remplacée par « Inscription pour les tables à Paris. Pas à Paris ? », qui la fait réapparaître. Le post-it, le badge, le titre, le chapeau, le remerciement et le pied de page parlent de Paris. Majuscules et accents sont ignorés (`?ville=Paris` marche aussi).
- **Sans ville, ou avec une ville qui n'est pas ouverte** (`?ville=lyon`) : la question est posée, obligatoire, et la page parle d'Auxerre et de Paris jusqu'au choix.
- **Sans JavaScript** : la question est toujours posée.
- La meta description et l’aperçu sur les réseaux sociaux (balises `og:*`, sans `og:url` pour garder `?ville=` et les `utm_*` du lien partagé) ne changent pas avec le lien : les robots n'exécutent pas le JavaScript. Une page par ville (`/paris/`) ne vaudra la peine que le jour où ces aperçus compteront.

La page ne parle ni de places, ni d'année, ni de « 1re édition » : seulement de la ville. L'e-mail « Faisons un peu connaissance » et le questionnaire de préparation reprennent la ville de la candidature.

## Envoi des candidatures (réception directe)

Le formulaire envoie vers la fonction Edge `recevoir-formulaire` : `https://vjczlgyyrzjgarfrjknd.supabase.co/functions/v1/recevoir-formulaire` (attribut `action` du `<form>`, et constante `RECEPTION_URL` dans `app.js` pour l'instance locale). Le site ne porte aucune clé : la fonction garde la clé `service_role` et appelle `public.recevoir_formulaire`, seule autorisée à écrire dans le schéma `private`.

Le parcours après le formulaire se fait en trois temps :

1. **La candidature** part dès que le formulaire est validé (envoi `type = candidature`).
2. **La question sur le prix** s'affiche. Pour la première table de chacun, le prêt et la livraison du livre sont offerts, et on demande : « Si votre place à une prochaine table était proposée à 9,90 € (prêt et livraison du livre compris, consommation non comprise), souhaiteriez-vous participer ? ». Un clic sur Oui, clairement / Peut-être / Non envoie la réponse (envoi `type = prix`).
3. **Le merci** s'affiche tout à la fin.

Chaque candidat qui répond au prix génère donc **deux envois**, reliés par le même `candidature_id` (et le même email). La candidature est enregistrée même si la personne ne répond pas au prix. Il n'y a plus de quota mensuel : les deux envois vont dans la base.

- **Avec JavaScript** : `app.js` envoie en arrière-plan (`fetch`, en-tête `Accept: application/json`). En cas d'échec, un message d'erreur s'affiche et on peut réessayer.
- **Une adresse, une candidature** : une inscription avec l'e-mail d'une autre candidature (casse et espaces ignorés) est refusée par la base (erreur « email déjà inscrit ») : rien n'est enregistré et aucun e-mail ne part. La landing affiche « Cette adresse e-mail est déjà inscrite. Une question ? Écrivez à contact@chapitrr.fr. » ; sans JavaScript, la page de la fonction le dit aussi.
- **Sans JavaScript** : le formulaire part en HTML classique, avec les mêmes noms de champs (sans la question sur le prix), et la fonction renvoie une page de remerciement simple.
- **Anti-spam** : le champ caché `_gotcha`. Les robots le remplissent ; la fonction refuse alors l'envoi silencieusement, sans rien écrire.

Tous les champs sont envoyés à plat (pas de JSON imbriqué) et arrivent tels quels dans `private.form_submissions` (archive brute), `private.applications` (candidature fusionnée) et `private.questionnaire_responses` (réponses). Une nouvelle candidature met aussi en file l'e-mail « Faisons un peu connaissance » (lien personnel vers le questionnaire) dans `private.application_notifications` : il part par `pg_net` dès l'inscription, sans que l'admin tourne, une seule fois par candidature, vers Mailpit en local et Mailjet en ligne (réglage `private.notification_settings`). L'envoi est noté dans `private.mail_sends` et apparaît dans l'admin.

### Envoi « candidature »

| Champ | Valeurs | Remarque |
|---|---|---|
| `type` | `candidature` | |
| `candidature_id` | identifiant court, par exemple `mux42272-fa138` | Relie la candidature à la réponse prix |
| `prenom` | texte | |
| `email` | email | Adresse de réponse de l'inscrit |
| `ville` | `Auxerre`, `Paris` | Nom de la ville (`villes.js`). Les candidatures d'avant la question ont reçu `Auxerre` |
| `formule` | `diner`, `verre`, `les-deux` | Champ obligatoire : les tables se composent par formule |
| `intention` | `amour`, `amitie`, `ouvert` (les deux), `soiree` (juste une belle soirée) | |
| `genre` | `femme`, `homme`, `autre` | Les candidatures plus anciennes peuvent valoir `non-precise` (option retirée) |
| `quiz_statut` | `complet`, `partiel`, `non fait` | Toujours envoyé : donne le taux de complétion du quiz |
| `quiz_role` | `lance`, `questionne`, `ecoute`, `fait-rire` | Envoyé seulement si la question a été répondue |
| `quiz_ambiance` | `debat`, `confidences`, `fous-rires`, `decouverte` | Idem |
| `quiz_affinites` | `humour`, `valeurs`, `passions`, `surprise` | Idem |
| `quiz_lecture` | `formalite`, `faisable`, `petit-defi`, `vrai-defi` | Idem |
| `landing` | `v4` | Version de la landing (constante `LANDING_VERSION` dans `app.js`) : `v4` depuis l’offre et la table en haut de page, `v3` depuis la ville, `v2` avant |
| `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term` | texte | Seulement si le lien visité contient ces paramètres, par exemple `?utm_source=instagram` |

Objet de l'email de notification : « Nouvelle inscription : <prénom> ».

### Envoi « prix »

| Champ | Valeurs | Remarque |
|---|---|---|
| `type` | `prix` | |
| `candidature_id` | le même que la candidature | |
| `prenom`, `email`, `formule` | ceux de la candidature | |
| `prix_teste` | `9,90` | Prix testé pour les tables suivantes, depuis l'attribut `data-prix` du bloc `#pricePanel` dans `index.html`. Les envois plus anciens peuvent contenir `49`, `19`, ou `0` (période où l'on demandait seulement si payer sa consommation convenait) |
| `prix_reponse` | `oui` (Oui, clairement), `peut-etre`, `non` | |
| `landing` | `v4` | |

Objet de l'email de notification : « Prix 9,90 € (tables suivantes) : <prénom> a répondu « … » » (texte de l'attribut `data-offre`).

Pour tester un autre prix : change `data-prix`, `data-offre` **et** le montant affiché dans la question (tout est dans `#pricePanel`).

Pour tester le parcours : lance le serveur local et l'instance Supabase (`./scripts/supabase.sh start`), remplis le formulaire, réponds à la question sur le prix, puis vérifie les lignes dans `private.applications` et l'e-mail dans Mailpit (`http://127.0.0.1:55324`).

## RGPD

- Sous le formulaire, une courte mention explique à quoi servent les réponses et renvoie vers `confidentialite.html`. Le pied de page contient aussi un lien « Confidentialité ».
- `confidentialite.html` est la politique de confidentialité. **Avant la mise en ligne, complète les passages surlignés en jaune** (responsable du traitement et email de contact) et vérifie la durée de conservation (12 mois après la dernière table de la personne, ou après son inscription si elle n'a participé à aucune table). La suppression elle-même n'est pas automatique.
- La question sur l'attirance (« vous aimeriez rencontrer des hommes, des femmes… ») sera posée dans l'application, pas sur la landing. Combinée au genre, elle révèle l'orientation sexuelle, une donnée sensible (RGPD, article 9) : c'est dans l'app qu'il faudra un consentement explicite.

## Mesure d'audience (PostHog)

Toute la logique est dans `analytics.js` : bandeau de consentement, chargement de PostHog, envoi des événements et anti-doublons. `app.js` ne connaît pas PostHog : il signale seulement les étapes du parcours par des événements DOM (`chapitrr:quiz-started`, `chapitrr:quiz-answered`, `chapitrr:quiz-completed`, `chapitrr:signup-completed`). Si `analytics.js` est bloqué ou si le visiteur refuse, le site fonctionne normalement.

### Consentement

- PostHog n'est chargé **qu'après un clic sur « Accepter »**. Avant, aucune requête vers PostHog, aucun cookie, aucun stockage (à part le choix lui-même, clé `chapitrr_consent`).
- Le choix est gardé 6 mois, puis redemandé.
- Le lien « Gérer les cookies » du pied de page rouvre le bandeau. Un refus après acceptation coupe l'envoi et efface les données PostHog du navigateur (`ph_*`).

### Événements

| Événement | Quand | Propriétés |
|---|---|---|
| `$pageview` | Une fois par page vue, dès que le consentement est donné (événement natif de PostHog, envoyé manuellement) | |
| `quiz_started` | Premier clic sur une réponse du quiz | |
| `quiz_question_answered` | Clic sur « Continuer » / « Voir mes réponses » | `question_number` (1 à 4) |
| `quiz_completed` | Fin des 4 questions | |
| `signup_started` | Première saisie dans le formulaire d'inscription | |
| `signup_completed` | Quand la fonction de réception confirme l'inscription (jamais en cas d'échec) | |

Chaque événement n'est envoyé qu'une fois par page vue (un quiz recommencé ne crée pas de doublon). Aucun prénom, email ou réponse n'est transmis. Un filtre `before_send` bloque tout autre événement : PostHog n'envoie rien d'automatique (pas d'autocapture, de session replay ni de sondage). Le `$pageview` natif est envoyé par `analytics.js` lui-même, ce qui alimente aussi le tableau de bord **Web analytics** de PostHog.

### Provenance (UTM)

`utm_source`, `utm_medium` et `utm_campaign` sont lus dans l'URL d'arrivée, puis enregistrés par PostHog (`register`) après le consentement : ils sont ajoutés à tous les événements, y compris `signup_completed`, même si l'utilisateur revient plus tard sans UTM dans l'URL. Une nouvelle visite avec d'autres UTM remplace les précédents (dernière source connue).

Exemple de lien à partager : `https://chapitrr.fr/?utm_source=facebook&utm_medium=social&utm_campaign=lancement-auxerre`

Les UTM d'un visiteur qui n'a pas encore accepté ne sont pas mémorisés : s'il quitte la page avant de choisir, sa source est perdue pour PostHog. La réception, elle, reçoit toujours les UTM présents dans l'URL au moment de l'inscription.

### Tester dans PostHog

1. Ouvre le site dans une fenêtre privée, sans bloqueur de publicité (ils bloquent PostHog), avec par exemple `?utm_source=test&utm_medium=test&utm_campaign=verification`.
2. Clique sur « Accepter ».
3. Dans PostHog (eu.posthog.com), ouvre **Activity → Live events**. `$pageview` apparaît en quelques secondes.
4. Fais le quiz puis remplis le formulaire. Chaque événement doit apparaître une seule fois, avec `utm_source = test`. Attention : une vraie inscription part aussi dans la base, supprime-la ensuite.

Pour le tunnel : **Product analytics → New insight → Funnel**, avec les étapes `$pageview` → `quiz_started` → `quiz_completed` → `signup_started` → `signup_completed`, et une ventilation (breakdown) par `utm_source`.

## Questionnaire des inscrits (`newsletter/`)

Page envoyée par email aux inscrits pour préparer leur table : goûts de lecture, conversation, ambiance, âge, secteur, enfants, statut relationnel, énergie sociale, temps libres, qualités, disponibilités, confirmation de participation. Page : `newsletter/questionnaire-inscriptions.html`. Elle reprend la feuille de style de la landing (`../styles.css`) et ajoute `questionnaire.css` et `questionnaire.js`. Pas de mesure d'audience, et la page n'est pas indexée par les moteurs de recherche (`noindex`).

### 1. Réception directe

Les réponses partent vers la même fonction Edge que les inscriptions, avec `type = questionnaire` : `https://vjczlgyyrzjgarfrjknd.supabase.co/functions/v1/recevoir-formulaire` (attribut `action` du formulaire de `newsletter/questionnaire-inscriptions.html`). La fonction écrit dans `private.questionnaire_responses` et rattache la réponse à sa candidature par le seul `candidature_id` du lien personnel : une réponse dont l'identifiant n'est celui d'aucune candidature est refusée (« lien personnel inconnu »), rien n'est enregistré.

Une réponse « Oui, je suis partant(e) ! » à la question 14 sélectionne la personne dans l'édition la plus récente de la ville de sa candidature, et la base lui envoie l'e-mail « Ton espace t'attend » (connexion à l'espace participant, profil prérempli avec ses réponses). Avec « J'aimerais avoir quelques précisions », ou pour une candidature sans ville, la sélection reste à l'admin (voir le README de l'admin, « Sélection automatique »).

### 2. Un lien par inscrit

Chaque inscrit reçoit un lien personnel :

```
https://chapitrr.fr/newsletter/questionnaire-inscriptions.html?id=<identifiant>&prenom=<prénom>&ville=<ville>
```

- `id` : utilise le **`candidature_id`** de l'inscrit (par exemple `mux42272-fa138`). Il est opaque, ce qui évite de mettre l'email dans l'URL : les URL se retrouvent dans l'historique du navigateur et les journaux des serveurs. La réponse est rattachée à la candidature par cet identifiant, et par lui seul.
- `prenom` : facultatif, il personnalise l'accueil (« Merci d'avoir rejoint l'aventure, Camille ! ») et le message de fin. Encode-le s'il contient des accents ou des espaces (`Jos%C3%A9`, `Anne%20Marie`). La plupart des outils d'emailing le font tout seuls avec une variable de fusion.
- `ville` : facultative, le nom de la ville de la candidature (`Auxerre`, `Paris`, voir `villes.js`). L'en-tête et les questions 13 et 14 en parlent ; sans elle (liens d'avant la question), la page parle d'Auxerre.
- **Sans `id`** (lien partagé ou tronqué), la page n'affiche pas les questions mais un message : le questionnaire s'ouvre avec le lien personnel reçu par e-mail, et contact@chapitrr.fr si on ne le retrouve pas. Sans JavaScript, l'identifiant n'est pas transmis : la fonction refuse l'envoi et affiche sa page d'erreur.

Le lien n'est pas un mot de passe : quelqu'un qui le reçoit peut répondre à la place de l'inscrit. Pour un questionnaire de préférences, c'est un risque acceptable.

### 3. Données reçues

| Champ | Valeurs |
|---|---|
| `type` | `questionnaire` |
| `participant` | l'`id` du lien |
| `identification` | `lien` (les anciennes réponses identifiées par email valent `email`) |
| `prenom` | le prénom du lien, s'il y en a un |
| `genres` | jusqu'à 3 parmi `contemporain`, `histoires-vraies`, `policier`, `science-fiction`, `fantasy`, `romance`, `aventure`, `humour`, `historique`, `classiques`, `entrepreneuriat`, `developpement-personnel`, séparés par des virgules ; ou `surprise` seul |
| `conversation` | jusqu'à 3 parmi `decortiquer-livre`, `anecdotes`, `parcours`, `points-de-vue`, `passions`, `projets` ; ou `un-peu-de-tout` seul |
| `ambiance` | `detendue`, `chaleureuse`, `curieuse`, `melange`, `surprise` |
| `age` | `18-24`, `25-34`, `35-44`, `45-54`, `55-64`, `65-plus` (les réponses plus anciennes peuvent valoir `non-precise`, option retirée) |
| `generation` | `ma-generation`, `tous-ages`, `peu-importe` |
| `secteur` | `sante-social`, `education`, `commerce`, `restauration`, `administration`, `finance`, `technique`, `travaux-manuels`, `culture`, `arts`, `politique`, `agriculture`, `autre`, `sans-activite` (ne travaille pas en ce moment), `non-precise` |
| `enfants` | `oui`, `non`, `non-precise` |
| `statut` | `celibataire`, `en-couple`, `marie-pacse`, `separe` (séparé(e), divorcé(e) ou veuf(ve)), `complique`, `non-precise` |
| `energie` | `introverti`, `extraverti`, `ambiverti` (les réponses plus anciennes peuvent valoir `non-precise`, option retirée) |
| `temps_libres` | jusqu'à 3 parmi `musique`, `voyager`, `cuisine`, `cafe`, `art-design`, `films`, `course-fitness`, `yoga-meditation`, `nature-randonnee`, `jeu-video`, `langues-cultures`, `animaux`, `tech`, `photographie`, `mixologie`, `vin`, `bieres`, `psychologie`, `benevolat`, `jeux-societe`, séparés par des virgules (les réponses plus anciennes peuvent valoir `non-precise`, option retirée) |
| `qualites` | jusqu'à 3 parmi `attentif`, `authentique`, `charismatique`, `captivant`, `pose`, `drole`, `intelligent`, `style`, `chaleureux`, `optimiste`, séparés par des virgules (les réponses plus anciennes peuvent valoir `non-precise`, option retirée) |
| `sujets_a_eviter` | texte libre (facultatif, 600 caractères max) |
| `disponibilites` | une ou plusieurs parmi `semaine-soir`, `vendredi-soir`, `samedi-journee`, `samedi-soir`, `dimanche-journee` ; ou `flexible` seul |
| `participation` | `oui`, `precisions` (l'idée plaît, mais souhaite quelques précisions) |

Objet de l'email de notification : « Questionnaire : <prénom> (<id>) ».

Toutes les questions sont obligatoires sauf la 12 (sujets à éviter). La tranche d'âge (question 4) n'a pas de réponse « Je ne préfère pas répondre » : elle est montrée aux convives dans le profil. Les questions 1, 2, 10 et 11, limitées à 3 réponses, grisent les autres réponses une fois la limite atteinte. « Peu importe, j'aime les surprises », « Un peu de tout, selon le feeling », « Mes disponibilités sont assez flexibles » et « Je ne préfère pas répondre » (temps libres et qualités) sont exclusives : les cocher décoche les autres réponses de la question, et inversement.

Si quelqu'un répond deux fois, Formspree garde les deux envois : retiens le plus récent pour un même `participant`.

## Questionnaire de satisfaction (`newsletter/`)

Page envoyée par e-mail aux convives le lendemain de leur table, à 10 h : comment ils l'ont vécue, et ce qui leur ferait envie pour la suite. Page : `newsletter/questionnaire-satisfaction.html`, avec `satisfaction.js` ; elle reprend `../styles.css` et `questionnaire.css`, et se déroule question par question comme le questionnaire des inscrits. Pas de mesure d'audience, `noindex`.

L'e-mail « Alors, cette table, Camille ? » part de la base (voir le README de l'admin, « E-mails automatiques ») ; l'admin peut aussi l'envoyer et relancer ceux qui n'ont pas répondu, depuis la carte de la table.

### Lien personnel

```
https://chapitrr.fr/newsletter/questionnaire-satisfaction.html?id=<candidature_id>&prenom=<prénom>&table=<id de la table>
```

- `id` : le `candidature_id` de la personne, comme pour le questionnaire des inscrits ;
- `prenom` : facultatif, il personnalise l'accueil et le message de fin ;
- `table` : l'identifiant de la table (UUID). Une personne peut avoir plusieurs tables : l'avis porte sur celle-ci.
- **Sans `id` ou sans `table` valide**, la page n'affiche pas les questions mais un message : le questionnaire s'ouvre avec le lien reçu par e-mail.

La base vérifie la candidature, sa place à la table et la table tenue (archivée le lendemain de la rencontre à 6 h). Sinon elle refuse, sans rien enregistrer et avec le même message dans tous les cas : « Ce lien ne correspond à aucune de tes tables passées ». Sur `localhost` ou `127.0.0.1`, la page envoie vers la fonction de l'instance locale (`http://127.0.0.1:55321`).

### Données reçues

Les réponses partent vers la fonction Edge `recevoir-formulaire`, avec `type = satisfaction`. Elles vont dans `private.questionnaire_responses` (questionnaire `satisfaction`, avec la table), et l'envoi complet dans `private.form_submissions`. Seul l'admin les lit, sur la carte de la table ; jamais les autres convives.

| Champ | Valeurs |
|---|---|
| `type` | `satisfaction` |
| `participant` | l'`id` du lien |
| `table` | la `table` du lien |
| `prenom` | le prénom du lien, s'il y en a un |
| `note` | `1` (décevante) à `5` (géniale) |
| `livre` | `adore`, `aime`, `mitige`, `pas-aime` |
| `recommandation` | `0` à `10` : recommanderait chapitrr. à un(e) ami(e) |
| `prochaine_table` | `oui`, `peut-etre`, `non` |
| `avec_qui` | `nouvelles-personnes`, `memes-convives` (retrouver ses convives), `melange`, `peu-importe` |
| `mot` | texte libre, facultatif (1 000 caractères au plus) |

Toutes les questions sont obligatoires sauf le mot. Si quelqu'un répond deux fois, les deux réponses sont gardées : l'admin lit la plus récente.

## Photos du hero

Le hero est un slider de 3 polaroids qui illustrent les étapes 2 à 4 : le livre qui arrive, la lecture, le dîner. Il s’ouvre sur la table (la photo 3), défile seul pendant deux tours, puis s'arrête. Il s'arrête aussi dès qu'on clique, et au survol. Il ne défile jamais si l'utilisateur a demandé moins d'animations.

1. Le livre arrive : Unsplash `photo-1776278726433-1cd96688ca7d` (un livre jaune vif sorti d'un colis en carton, mur bleu)
2. Dix jours pour le lire : Pexels `6496136` (une femme noire à lunettes, en pull rouge, sourit en lisant)
3. On passe à table : Pexels `6954047` (2 femmes et 2 hommes qui trinquent de part et d'autre de la table, à la bougie)

Ce sont des photos gratuites (Unsplash pour la première, Pexels pour les deux autres), chargées depuis leur CDN pour le prototype. Pour la production, télécharge-les (ou remplace-les par tes propres photos) et vérifie la licence et les droits à l'image des personnes visibles.
