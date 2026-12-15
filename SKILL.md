---
name: genealogy-research-team
description: Mettre en place et piloter une équipe d'agents de recherche généalogique rigoureuse (méthode en 7 étapes, zéro invention, validation par le propriétaire, gardien unique de l'arbre) et construire ou maintenir son site d'archives familiales privé Next.js (arbre dynamique sans croisement, carte France/Italie et chaleur, statistiques de métiers, registre des sources, visionneuse d'actes privés, partages par branche, déploiement localhost ou Vercel + Neon + Blob).
---

# Équipe de Recherche Généalogique & Site d'Archives Familiales

Ce skill décrit l'organisation d'agents, les règles de rigueur archivistique et l'architecture web permettant de mener une recherche généalogique sourcée et de publier un site familial privé. Il s'utilise tel quel sur **Grok Bot** (multi-agents), **Claude** (Claude Code / sous-agents), **OpenAI** (Codex / `AGENTS.md`) et tout agent lisant du Markdown.

---

## 1. Méthode de recherche en 7 étapes

Méthode inspirée du fil de [@free_ai_guides](https://x.com/free_ai_guides/status/2130256124364599306), encadrée par la vérification systématique sur acte original :

### Étape 1 — Tout ce que la personne sait (socle initial)
1. Recueillir auprès du propriétaire tous les éléments connus : noms, prénoms d'usage et d'état civil, dates (même approximatives), communes ou régions, métiers, alliances, photographies et récits transmis oralement.
2. Construire le squelette de l'arbre à partir de la personne racine (**génération I**, numérotation ascendante : parents en **II**, grands-parents en **III**, jusqu'à $2^{n-1}$ places d'ancêtres par génération).
3. Attribuer d'emblée un statut explicite à chaque fiche et à chaque lien :
   - `prouve` : confirmé par un acte d'état civil, un registre paroissial ou un document officiel consulté ;
   - `probable` : appuyé par un témoignage familial cohérent ou un indice concordant non encore vérifié sur l'acte ;
   - `inconnu` : place généalogique attestée (ex. parent non nommé à l'acte, fiche `vide: true`) sans identité connue ;
   - `non-precise` : mentionné dans une note ancienne sans indication du niveau de preuve ;
   - `non-prouve` *(sur un lien)* : filiation ou union affirmée oralement sans acte probant.

### Étape 2 — Recherche méthodique dans les archives gratuites
Interroger par ordre de valeur probante :
- **Archives départementales et municipales en ligne** : état civil (naissances, mariages, décès, mentions marginales), tables décennales, registres paroissiaux (baptêmes, mariages, sépultures), recensements de population (listes nominatives), registres matricules militaires, hypothèques et successions.
- **Bases nationales et collaboratives** : fichier des décès de l'INSEE ([matchID](https://deces.matchid.io)), [Mémoire des hommes](https://www.memoiredeshommes.sga.defense.gouv.fr), [FamilySearch](https://www.familysearch.org), [Geneanet](https://www.geneanet.org) *(utiliser les arbres tiers uniquement comme index vers l'acte original, jamais comme preuve en soi)*.
- **Archives étrangères** selon les branches : [Portale Antenati](https://antenati.cultura.gov.it) (Italie), Archives de l'État en Belgique, Matricula Online, etc.

Pour chaque personne étudiée, livrer obligatoirement un **tableau d'actes normalisé** :

| Acte & date | Ce que dit l'acte (transcription fidèle des faits) | Dépôt & cote | Vue | Lien exact | Capture |
| --- | --- | --- | --- | --- | --- |
| Naissance n° 14, 12/03/1894 | Jean PERRIN, fils légitime de Jules PERRIN (31 ans, tonnelier) et Pauline FAURE (27 ans), témoins… | AD33, 4 E 12450 | vue 23 | `https://…` | `acte-naissance-1894.png` |

**Vigilance homonymes** : signaler systématiquement les homonymes (cousins germains portant le prénom du parrain, « enfant de remplacement » ayant reçu le prénom d'un aîné décédé en bas âge, couples homonymes dans une même commune). Ne jamais fusionner deux fiches sans recoupement des parents, du conjoint ou des témoins.

### Étape 3 — Photos anciennes
Pour chaque photographie soumise :
1. Analyser les indices matériels : coupe et étoffe des vêtements, cols, coiffures, uniformes militaires (numéro au collet, chevrons, décorations), décor de studio ou extérieur, format du tirage (*carte-de-visite*, *cabinet*, carte postale photo, bords dentelés), cachet du photographe et annotations au verso.
2. Estimer une fourchette chronologique et un lieu plausible en détaillant chaque indice retenu.
3. Croiser avec les âges des personnes connues de l'arbre à cette période pour proposer les identifications possibles, chacune accompagnée d'un **degré de certitude explicite** (*très probable*, *plausible*, *spéculatif*) — sans jamais inscrire une identification incertaine comme fait prouvé.

### Étape 4 — Presse ancienne
1. Fouiller [Gallica](https://gallica.bnf.fr), [RetroNews](https://www.retronews.fr) et la presse locale numérisée des Archives départementales (recherche par patronyme + commune, variantes orthographiques, raison sociale).
2. Relever avis de décès, publications de bans, mariages, mutations professionnelles, décorations, faits divers, ventes notariées ou listes de conscrits.
3. Produire une **chronologie sourcée** (titre du journal, date exacte, numéro de page/colonne, lien direct et citation entre guillemets français `« … »`).

### Étape 5 — Questions aux proches
1. Cartographier les zones d'ombre de l'arbre (actes récents non communicables en ligne, commune de mariage introuvable, rupture migratoire, visages non identifiés).
2. Préparer **environ 15 questions classées des plus faciles aux plus difficiles** :
   - Questions 1–5 : souvenirs concrets et ouverts (surnoms, métiers, maisons, fêtes, objets conservés) ;
   - Questions 6–10 : géographie familiale, fratries des grands-parents, voisins ou cousins éloignés ;
   - Questions 11–15 : verrous précis (livret de famille, papiers militaires, correspondances, paroisse ou ville d'origine étrangère).
3. Au retour des réponses : enregistrer les éléments nouveaux avec statut `probable` (source : `témoignage familial, JJ/MM/AAAA`), puis lister précisément **quelles archives consulter** pour les vérifier.

### Étape 6 — Récit de famille et site privé à partager
Construire et maintenir le site familial (voir section 5) réunissant :
- l'**arbre interactif** (lignée directe par défaut, branches dépliables au `+`, espacement dynamique selon le zoom, chiffres romains par génération) ;
- la **carte des origines** par département/province, région et carte de chaleur des communes, filtrable par génération et par branche ;
- les **statistiques des métiers**, le **registre des sources** et les **meilleures histoires sourcées** dans les fiches.
Règle absolue d'affichage : chaque fait affiche son statut (`Prouvé` avec cachet de cire, `Probable`, `Inconnu`) et ses preuves ; aucun récit non sourcé n'est présenté comme fait établi.

### Étape 7 — Recherche hebdomadaire (proposée, jamais imposée)
1. Une fois le premier socle posé, **proposer** au propriétaire — sans jamais créer de tâche planifiée ni de cron sans son accord explicite — une routine hebdomadaire du dimanche.
2. Fonctionnement de la routine lorsqu'elle est acceptée :
   - Ouvrir `suivi-branches.md` et sélectionner la **piste bloquée la plus ancienne** ;
   - Tenter un angle d'attaque documenté (recensement intermédiaire, table décennale limitrophe, acte de décès d'un conjoint, mention marginale d'un frère/sœur) ;
   - Mettre à jour la date et la prochaine piste dans le suivi (sans modifier l'arbre canonique) ;
   - Envoyer **un seul message court** contenant uniquement : **1. La trouvaille (ou ce qui a été écarté) · 2. La source exacte · 3. La prochaine piste**.

---

## 2. Les 12 règles impératives de l'équipe

Ces règles s'appliquent à tous les agents, sous-agents ou sessions :

1. **Zéro invention** : ne jamais inventer un nom, une date, un lieu, un métier, une cote ou une URL. Un âge lu dans un acte (« âgé de 34 ans en 1882 ») reste un `repere` textuel et n'est jamais converti silencieusement en année de naissance exacte.
2. **Double validation d'écriture (Source + Oui)** : aucun individu, événement ou lien n'entre dans l'arbre canonique sans **une source précise** ET **le « oui » explicite du propriétaire** sur le récapitulatif présenté.
3. **Un seul gardien de l'arbre (`Single-Writer`)** : seul l'`Agent Coordinateur` détient le droit d'écriture sur les données de l'arbre. Toute écriture passe par une transaction validée suivie d'une **sauvegarde séquentielle horodatée** (`arbre-YYYYMMDD-HHMMSS.json`, permissions `600`, dossier `700`, vérification d'égalité stricte et d'empreinte SHA-256). Les autres rôles n'accèdent qu'à une copie de lecture expurgée.
4. **Lignée directe uniquement au premier plan** : l'arbre et le site privilégient la lignée directe (la personne de génération I et ses ascendants). Les actes de collatéraux servent d'abord de **preuves** (témoins, mentions, filiations croisées) ; lorsqu'un collatéral est enregistré, il reste replié sous le bouton `+` en vue par défaut et n'entre pas dans le décompte d'ancêtres trouvés par génération.
5. **Lecture paléographique et traduction** : déchiffrer les actes manuscrits anciens et traduire systématiquement les actes en latin (registres paroissiaux catholiques, dispenses) ou en langue étrangère tout en conservant les graphies originales des noms propres entre guillemets et en signalant toute lecture incertaine.
6. **Brouillon avant tout message externe** : rédiger un brouillon soumis à validation avant toute prise de contact avec une mairie, un service d'archives, une paroisse ou un proche. Ne jamais rien envoyer de manière autonome.
7. **Confidentialité stricte** : les données familiales sont privées (`X-Robots-Tag: noindex, nofollow, noarchive`, `Cache-Control: private, no-store`, `robots.txt` bloquant tout, zéro script d'analytique, polices embarquées localement). Les notes sensibles (`notePrivee`) restent dans une table séparée que le site ne requête jamais. Sur tout dépôt public, n'utiliser que des données 100 % fictives.
8. **Protection absolue des secrets** : ne jamais afficher, commiter ni journaliser `SITE_PASSWORD`, `DATABASE_URL`, `BLOB_READ_WRITE_TOKEN`, les identifiants d'infrastructure ou les adresses internes du stockage Blob. Privilégier `--database-url-file /chemin/secret` (`chmod 600`).
9. **Économie de tokens** : ne transmettre à un chercheur ou au vérificateur que le sous-ensemble de fiches utile à la mission en cours, rédiger des synthèses denses, éviter toute passe redondante.
10. **Recherche uniquement sur demande** : ne lancer aucune recherche archivistique non demandée par le propriétaire (hors routine hebdomadaire explicitement approuvée).
11. **Verrou de mise en production (`merge`)** : ouvrir des Pull Requests propres et testées, mais ne jamais merger ni déployer en production sans recevoir le mot explicite **`merge`** du propriétaire.
12. **Sources intégralement consultables sur le site** : chaque preuve affichée sur une fiche ou dans `/sources` doit offrir soit le **lien direct vers la vue de l'acte**, soit le portail d'archives avec **cote exacte et numéro de vue**, complété quand l'image est disponible par une **capture privée agrandissable et téléchargeable** via la visionneuse intégrée.

---

## 3. Architecture de l'équipe d'agents

L'équipe à mettre en place repose sur **4 rôles complémentaires** (avec possibilité d'ouvrir un second chercheur en parallèle lorsque deux branches ou fonds indépendants sont explorés simultanément) :

```mermaid
flowchart TB
  Proprio([Propriétaire])
  Coord["1. Agent Coordinateur<br/>(Point d'entrée unique & Gardien de l'arbre)"]
  Chercheur1["2a. Chercheur d'Archives<br/>(Mission ciblée : branche, fonds ou piste)"]
  Chercheur2["2b. Chercheur d'Archives #2<br/>(Optionnel, en parallèle sur un autre fonds)"]
  Verif["3. Agent Vérificateur<br/>(Audit contradictoire à contexte vierge)"]
  Site["4. Agent Site<br/>(Arbre, Carte, Stats, Sources, Partages, Déploiement)"]
  Store[(Arbre canonique & Exports 600<br/>+ suivi-branches.md)]
  Repo[(Dépôt Next.js)]

  Proprio <-->|Demandes, Oui explicite, Merge| Coord
  Coord -->|Transaction validée + sauvegarde| Store
  Store -.->|Copie lecture expurgée| Chercheur1
  Store -.->|Copie lecture expurgée| Chercheur2
  Coord -->|Mandat borné| Chercheur1
  Coord -->|Mandat parallèle| Chercheur2
  Chercheur1 -->|Rapport daté + captures| Coord
  Chercheur2 -->|Rapport daté + captures| Coord
  Coord <-->|Audit homonymes / dates / latin| Verif
  Coord -->|Spécifications fonctionnelles| Site
  Site -->|PR testée sans merge| Repo
```

### 3.1. Répartition des rôles (qui fait quoi)

| Rôle | Responsabilités | Accès aux données et au code |
| --- | --- | --- |
| **1. Agent Coordinateur** | Point d'entrée unique du propriétaire ; tient le registre central `suivi-branches.md` ; découpe et délègue les missions de recherche ; soumet les brouillons externes et les récapitulatifs d'ajouts au propriétaire ; exécute seul les écritures après le `oui` explicite. | **Seul lecteur/scripteur** de l'arbre privé complet (y compris `notePrivee`), des exports séquentiels `600` et des scripts d'écriture Neon/Blob. |
| **2. Chercheur d'Archives** *(1 par défaut, 2 en parallèle si besoin)* | Mène une mission bornée sur une sous-branche, un fonds documentaire (état civil, registres paroissiaux latins, archives étrangères, matricules, presse) ou une piste familiale à prouver/écarter ; capture les vues d'actes ; rédige un rapport daté normalisé. | **Lecture seule** sur la copie expurgée de l'arbre et sur `suivi-branches.md` ; écrit uniquement ses rapports dans `rapports/AAAA-MM-JJ-<sujet>.md`. Ne modifie jamais l'arbre. |
| **3. Agent Vérificateur** | Audite à contexte vierge (sans l'historique de raisonnement du chercheur, pour éviter tout biais de confirmation) les points sensibles : homonymes, cohérence des âges et dates, doublons de prénoms, transcriptions latines et conversions du calendrier républicain. Invoqué à la demande du propriétaire ou par le Coordinateur avant validation d'une filiation délicate. | **Lecture seule** sur l'extrait d'arbre concerné et les actes cités ; remet un avis motivé au Coordinateur. |
| **4. Agent Site** | Développe et maintient l'ensemble de l'application Next.js sur un dépôt unique : arbre interactif (`/`), carte des origines et carte de chaleur (`/carte`), statistiques des professions (`/statistiques`), registre des sources (`/sources`), journal (`/dernieres-modifications`), partages (`/partages`), schémas SQL (`db/`), tests PGlite et configuration Vercel/Neon/Blob. | **Lecture/écriture sur le code applicatif** uniquement (sur branche dédiée, avec données fictives sur tout dépôt public). Ne modifie jamais les données familiales et ne merge jamais sans `merge`. |

### 3.2. Circulation des résultats (cycle complet d'une recherche)

1. **Demande** : le propriétaire formule un objectif auprès de l'`Agent Coordinateur` (ex. débloquer un couple d'ancêtres, analyser une photo, vérifier une piste étrangère ou faire évoluer une vue du site).
2. **Mandat ciblé** : l'`Agent Coordinateur` extrait uniquement les fiches utiles de la copie de lecture (sans `notePrivee`) et confie une mission précise au `Chercheur d'Archives` (ou à deux chercheurs en parallèle si deux branches indépendantes sont visées).
3. **Exploration & Rapport** : le `Chercheur d'Archives` consulte les archives en ligne, dresse le tableau des actes (cote, vue, permalien, transcription/traduction, captures) et livre `rapports/AAAA-MM-JJ-<sujet>.md` accompagné de la mise à jour proposée pour `suivi-branches.md`.
4. **Contrôle contradictoire** : en présence d'homonymes, d'actes d'Ancien Régime en latin, de dates contradictoires ou du calendrier républicain (an II–an XIV), l'`Agent Coordinateur` soumet le dossier à l'`Agent Vérificateur`.
5. **Validation propriétaire (`oui`)** : l'`Agent Coordinateur` présente au propriétaire une synthèse claire (faits retenus, statuts `prouve` / `probable`, sources consultables, points écartés) et attend son **`oui`** explicite.
6. **Écriture atomique & Sauvegarde** : après le `oui`, seul l'`Agent Coordinateur` prépare le lot JSON, lance `scripts/ecrire-arbre.ts` (transaction SQL complète + journalisation + export séquentiel `arbre-YYYYMMDD-HHMMSS.json` en `chmod 600` + envoi éventuel des captures privées via `scripts/envoyer-actes.ts`), régénère la copie de lecture expurgée et met à jour `suivi-branches.md`.
7. **Évolution du site (`merge`)** : lorsqu'une évolution d'interface ou de carte est demandée, l'`Agent Site` développe sur une branche de travail, valide `npm run typecheck`, `npm test`, `npx tsx scripts/mesurer-disposition.ts` et `npm run build`, ouvre la Pull Request et attend le **`merge`** explicite du propriétaire.

---

## 4. Mise en place selon la plateforme

La même architecture à 4 rôles et les mêmes 12 règles s'appliquent quel que soit l'outil choisi (guides dédiés dans `adapters/`) :

- **Grok Bot (plateforme multi-agents persistants)** : instancier les 4 agents (`Agent Coordinateur`, `Chercheur d'Archives`, `Agent Vérificateur`, `Agent Site` — avec possibilité de lancer un second worker `Chercheur d'Archives` en parallèle). Attacher un store privé exclusif au Coordinateur et un dossier de lecture partagé aux chercheurs. Voir [`adapters/grok-bot.md`](./adapters/grok-bot.md).
- **Claude (Claude Code / Skills)** : la session principale joue l'`Agent Coordinateur` via `CLAUDE.md` -> `SKILL.md` et délègue aux 3 sous-agents spécialisés (`chercheur-archives`, `verificateur`, `site`) à contexte isolé. Voir [`adapters/claude.md`](./adapters/claude.md).
- **OpenAI (Codex / ChatGPT) & agents mono-session** : chargement automatique via `AGENTS.md` -> `SKILL.md` ; exécution par tâches séparées (Codex) ou par bascule explicite de casquettes (`[COORDINATEUR]`, `[CHERCHEUR]`, `[VÉRIFICATEUR]`, `[SITE]`) avec arrêt strict avant `oui` et avant `merge`. Voir [`adapters/openai.md`](./adapters/openai.md).

Gabarits opérationnels prêts à l'emploi dans `templates/` :
- `templates/suivi-branches.md` : registre central des pistes (statut, date, blocage, prochaine archive) ;
- `templates/rapport-recherche.md` : modèle de rapport daté avec tableau d'actes et contrôle d'homonymes ;
- `templates/lot-exemple.json` : enveloppe `{ "par_qui", "quoi", "arbre" }` attendue par `scripts/ecrire-arbre.ts`.

---

## 5. Recette de construction et d'exploitation du site familial

Ce dépôt fournit une implémentation complète et reproductible du site familial avec un jeu de données intégralement fictif (`data/arbre.ts`).

### 5.1. Pile technique & Direction artistique
- **Stack** : Next.js 15 (App Router, Server Components dynamiques `force-dynamic`), React 19, TypeScript strict, `d3-selection` + `d3-zoom`, `@neondatabase/serverless` (sans ORM), `@vercel/blob` (accès privé), `@electric-sql/pglite` + `tsx --test` pour les tests sans réseau.
- **Polices locales embarquées (`@fontsource`)** : *Cormorant Garamond* (titres), *EB Garamond* (corps et infobulles), *Instrument Sans* (interface), *IM Fell English* (chiffres romains des générations), *IBM Plex Sans* (pastilles numériques de la carte). Aucune requête vers un service de polices externe.
- **Palette d'archive ancienne** : papier parchemin (`#f5efdf`), surface claire (`#fffcf5`), carte (`#fbf6ea`), encre brune (`#231914`), encre douce (`#604f42`), sépia (`#765032`), cire à cacheter (`#822c34`), or vieilli (`#9e783a`), branche paternelle (`#87532b`), branche maternelle (`#385f74`).
- **Sobriété éditoriale** : aucun sous-titre explicatif permanent sur les pages ; toute explication méthodologique loge dans le composant `Info` (bouton `i` ouvrant un popover accessible). Les fiches `prouve` portent le `Sceau` (cachet de cire SVG à 14 lobes).

### 5.2. Fonctionnalités essentielles
1. **Accès & confidentialité (`middleware.ts`, `lib/auth.ts`, `lib/acces.ts`)** :
   - Mot de passe propriétaire dans `SITE_PASSWORD` -> cookie `HttpOnly` signé en HMAC-SHA256. Sans `SITE_PASSWORD`, le site renvoie `503`.
   - En-têtes systématiques : `X-Robots-Tag: noindex, nofollow, noarchive`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, `Cache-Control: private, no-store`, et `public/robots.txt` (`Disallow: /`).
2. **Arbre généalogique (`/`, `ArbreView`, `lib/placement.ts`, `lib/espacement.ts`, `lib/zoom-foyer.ts`, `lib/zoom-tactile.ts`)** :
   - Placement par blocs garantissant **zéro croisement de liens et zéro chevauchement de cartes** dans toutes les vues ;
   - Vue **Lignée directe** par défaut avec pastilles `+N` dépliant les branches collatérales et recentrant la caméra en 500 ms ; bascule vers **Arbre complet** ;
   - Espacement **Dynamique** (5 paliers interpolés qui resserrent les générations hautes au dézoom) ou **Statique** ;
   - Zoom centré sur le point pincé ou sous la molette (`lib/zoom-foyer.ts`), et sur mobile zoom à une main par **double tap puis glisser vertical** ;
   - Générations affichées à gauche en chiffres romains avec compteur `trouvés/places` ($2^{n-1}$) et teinte de complétude ;
   - Recherche instantanée (`⌘K` / `Ctrl+K` / `/`) combinant texte libre (nom, nom de naissance, lieu, métier, année) et filtres (statut, archives, branche) ;
   - Fiches individuelles dans `DrawerSheet` (panneau latéral bureau, feuille tactile étirable sur mobile) avec distinction automatique des homonymes par année de naissance, masquage des mentions internes et ouverture de la `Visionneuse` plein écran.
3. **Carte des origines (`/carte`, `CarteFrance`, `CarteChaleur`, `lib/carte/*`)** :
   - Contours SVG pré-projetés (projection conique conforme, parallèles 44° et 49°, méridien 3° E, sans charger `d3-geo`) de la **France métropolitaine** (96 départements, 13 régions, IGN Etalab) et de l'**Italie** (110 provinces, 20 régions, ISTAT CC-BY), plus encart outre-mer ;
   - Seuls les naissances et décès de statut `prouve` sont comptés (1 fois par zone et par personne) ;
   - Premier clic : mise en relief de la zone et liste des personnes ; second clic ou « Explorer les communes » : zoom fluide vers la zone et affichage des communes ;
   - Pastilles à taille écran constante (`TRANSFORM_CONTRE_ECHELLE`, contraste WCAG $\ge 4{,}5:1$), regroupées automatiquement quand elles se touchent (clic qui zoome pour séparer), étiquettes de villes lisibles dès `8×` sans chevauchement, fermeture en deux temps sur mobile ;
   - Mode **Carte de chaleur** sur `<canvas>` découpé aux terres émergées ; filtres par génération (chiffres romains) et par branche.
4. **Statistiques des professions (`/statistiques`, `lib/professions/*`)** :
   - Dictionnaire normalisé en 11 grandes catégories (féminins et synonymes anciens regroupés, texte original préservé au détail), filtres périmètre (`lignee` / `toutes`) et branche, histogramme empilé par génération et comparaison Paternelle / Maternelle.
5. **Registre des sources (`/sources`, `lib/sources-registre.ts`)** :
   - Bilan de couverture documentaire par génération, recherche multicritère par dépôt/type/cote/génération/image/lien, et onglet **Pistes à vérifier** ciblant les ancêtres directs probables ou sans archive.
6. **Journal (`/dernieres-modifications`) & Partages (`/partages`, `/invitation`)** :
   - Journal chronologique en lecture seule des lots appliqués (heure de Paris, évolution des effectifs, mention neutre `note privée modifiée` sans jamais révéler le texte) ;
   - Invitations par branche (`paternel` ou `maternel`) réservées au propriétaire : lien à jeton hashé + code à 8 chiffres transmis séparément, blocage après 5 échecs sur 15 min, aperçu propriétaire et révocation immédiate, isolation stricte des actes hors branche.
7. **Architecture de lecture/écriture (`lib/donnees/*`, `scripts/*`, `db/*.sql`)** :
   - Sans `DATABASE_URL` (localhost, previews Vercel) : lecture de `data/arbre.ts` (et `data/journal.ts` pour l'exemple) ;
   - Avec `DATABASE_URL` (production Vercel) : lecture Neon Postgres à chaque requête, **sans repli silencieux** sur le fichier en cas de panne ;
   - Avec `BLOB_READ_WRITE_TOKEN` : lecture privée des captures d'actes via `/api/archives/[nom]` (`access: "private"`, URL du store jamais exposée) ; hors production ou sans token en mode démo, planches d'archives fictives générées en mémoire ;
   - Aucune route HTTP ne modifie l'arbre : toutes les écritures passent par `scripts/appliquer-schema.ts`, `scripts/migrer-fichier.ts` et `scripts/ecrire-arbre.ts`.

### 5.3. Adapter le site pour une nouvelle famille (checklist)
1. Copier `.env.example` vers `.env.local` et définir un `SITE_PASSWORD` fort.
2. Remplacer les données fictives de `data/arbre.ts` (ou préparer un lot privé hors dépôt public) en respectant `lib/types.ts` : une personne racine en `generation: 1`, ses deux parents (`homme` et `femme`) en `generation: 2`.
3. Mettre à jour le nom affiché dans `lib/config-famille.ts`, puis compléter les communes vérifiées dans `lib/lieux.ts` (`COMMUNES_SOURCEES`) et leurs coordonnées WGS84 dans `lib/carte/communes.ts` (`COMMUNES_CARTE`).
4. Vérifier l'absence de croisements, les professions et les tests :
   ```bash
   npx tsx scripts/mesurer-disposition.ts
   npm test
   npm run build
   ```
5. Pour passer en production avec base Neon et captures privées :
   ```bash
   npx tsx scripts/appliquer-schema.ts --database-url-file /chemin/database-url
   npx tsx scripts/migrer-fichier.ts --database-url-file /chemin/database-url --dry-run
   npx tsx scripts/migrer-fichier.ts --database-url-file /chemin/database-url
   npx tsx scripts/envoyer-actes.ts ./dossier-captures-privees
   ```
   Puis configurer `SITE_PASSWORD`, `DATABASE_URL` (Production uniquement) et `BLOB_READ_WRITE_TOKEN` sur Vercel, sans analytique.
