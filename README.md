# genealogy-research-team

Recette portable d'équipe d'agents IA et application web clé en main pour construire, vérifier et publier un arbre généalogique familial sourcé par les archives publiques.

Ce dépôt réunit deux briques complémentaires :

1. **Un skill portable multi-outils** (`SKILL.md`, `AGENTS.md`, `CLAUDE.md`, `adapters/`, `templates/`) qui définit l'organisation d'agents, la méthode de recherche dans les archives publiques (état civil, registres paroissiaux, matricules militaires, recensements, INSEE, Portale Antenati), le double contrôle de preuve et le protocole de validation humaine.
2. **L'application web complète** (Next.js 15, React 19, TypeScript, D3, PostgreSQL / Neon optionnel, stockage d'actes privés optionnel) livrée avec un jeu de données d'exemple entièrement fictif (**43 personnes sur 7 générations** autour de `Camille MOREAU`, familles Moreau et Valenti) pour démarrer immédiatement en `localhost` sans base externe.

---

## Organisation d'agents à mettre en place

L'équipe repose sur **4 rôles complémentaires** aux responsabilités strictement séparées :

| Rôle | Mission principale | Droit d'écriture sur l'arbre |
| --- | --- | --- |
| **Agent Coordinateur** | Interlocuteur unique du propriétaire. Tient l'état d'avancement des branches, distribue les missions ciblées, synthétise les preuves soumises au propriétaire et écrit les lots validés après son `oui` explicite. | **Seul autorisé** à enregistrer un lot validé (`npm run arbre:ecrire`) |
| **Chercheur d'Archives** *(1 ou 2 en parallèle)* | Explore une branche précise dans les registres en ligne (AD françaises, Archives de Paris, Grand Mémorial, INSEE matchID, Portale Antenati, FamilySearch), capture les actes originaux et rédige un rapport structuré. | Aucun (lecture et rapport uniquement) |
| **Agent Vérificateur** | Relit de manière indépendante chaque acte cité avant présentation au propriétaire : contrôle les dates, lieux, âges, filiations, homonymies et attribue le niveau de preuve (`prouve`, `probable`, `inconnu`). | Aucun (audit contradictoire uniquement) |
| **Agent Site** | Maintient l'application web dans son ensemble : arbre interactif sans croisement, carte France + Italie + outre-mer, statistiques de métiers, registre des sources, journal des modifications, partages invités et tests. | Code, styles, schémas SQL et tests (via PR, sans merge automatique) |

### Circulation des résultats

1. Le propriétaire indique une piste ou un point de départ familial à l'**Agent Coordinateur**.
2. Le coordinateur confie une mission bornée (une branche, une commune ou une tranche décennale) à un **Chercheur d'Archives** (ou deux chercheurs en parallèle sur deux branches indépendantes, par exemple côté paternel et côté maternel).
3. Le chercheur remet un rapport normalisé (`templates/rapport-recherche.md`) accompagné des cotes, numéros de vues, liens directs et copies d'actes.
4. L'**Agent Vérificateur** rouvre chaque source primaire citée, vérifie la concordance des faits et écarte toute déduction non prouvée ou tout risque d'homonymie.
5. L'**Agent Coordinateur** présente la synthèse vérifiée au propriétaire et attend son **`oui` explicite** avant de préparer le lot JSON (`templates/lot-exemple.json`), de lancer un `--dry-run`, puis d'écrire la modification dans l'arbre.
6. Les évolutions logicielles confiées à l'**Agent Site** passent systématiquement par une branche dédiée, la suite de tests complète et une Pull Request laissée ouverte jusqu'au mot explicite `merge` du propriétaire.

---

## Utiliser le skill dans votre environnement d'agents

Le fichier [`SKILL.md`](./SKILL.md) constitue la source de vérité unique. Les adaptateurs fournis permettent de l'utiliser directement quel que soit votre outil :

- **Grok Build / Cursor** : [`AGENTS.md`](./AGENTS.md) et [`adapters/grok-bot.md`](./adapters/grok-bot.md) (`CreateAgent`, `SendToAgent`, `computerUseV2`, `ManagePullRequest`).
- **Claude Code** : [`CLAUDE.md`](./CLAUDE.md) et [`adapters/claude.md`](./adapters/claude.md) (sous-agents `.claude/agents/` et délégation par `Task`).
- **Codex CLI / OpenAI Agents SDK / générique** : [`AGENTS.md`](./AGENTS.md) et [`adapters/openai.md`](./adapters/openai.md) (handoffs typés et worktrees Git isolés).

Les gabarits prêts à l'emploi se trouvent dans [`templates/`](./templates/) :

- [`templates/suivi-branches.md`](./templates/suivi-branches.md) : tableau de suivi des branches et verrous archivistiques tenu par le coordinateur.
- [`templates/rapport-recherche.md`](./templates/rapport-recherche.md) : format de retour d'un chercheur d'archives et visa du vérificateur.
- [`templates/lot-exemple.json`](./templates/lot-exemple.json) : exemple de lot transactionnel `{ par_qui, quoi, arbre }` prêt pour `npm run arbre:ecrire -- --dry-run`.

---

## Démarrage rapide en local (sans base de données)

Prérequis : **Node.js >= 22** et `npm`.

```bash
npm install
cp .env.example .env.local
```

Renseignez uniquement un mot de passe local dans `.env.local` :

```bash
SITE_PASSWORD="un-mot-de-passe-local-solide"
```

Lancez le serveur de développement :

```bash
npm run dev
```

Ouvrez `http://localhost:3000` et connectez-vous avec la valeur de `SITE_PASSWORD`. Sans `DATABASE_URL` ni `BLOB_READ_WRITE_TOKEN`, l'application charge automatiquement l'arbre fictif `data/arbre.ts`, le journal d'exemple `data/journal.ts` et génère à la volée les fac-similés sépia des quatre actes d'exemple.

---

## Fonctionnalités du site

- **Arbre généalogique interactif (`/`)** : rendu SVG net à tout niveau de zoom (`d3-zoom` + gestes tactiles), mode *Lignée directe* avec dépliement progressif des branches collatérales, mode *Arbre complet*, isolement d'une branche, recherche instantanée multi-critères, et algorithme de placement garantissant zéro chevauchement de cartes et zéro croisement parasite de traits.
- **Panneau biographique & visionneuse d'actes** : fiche détaillée par personne (état civil, unions, filiation, fratrie, notes, sources d'archives normalisées) et visionneuse plein écran des copies d'actes servies via route authentifiée `/api/archives/[nom]`.
- **Carte géographique (`/carte`)** : projection conique conforme couvrant les 96 départements français et les 110 provinces italiennes (choroplèthe par région ou département/province selon le zoom, pastilles regroupées dynamiquement, étiquettes sans collision, couche de densité Canvas et encart outre-mer).
- **Statistiques socio-professionnelles (`/statistiques`)** : classification canonique des métiers relevés dans les actes, répartition par catégorie, évolution générationnelle, comparaison femmes/hommes et ancrage territorial.
- **Registre des sources (`/sources`)** : inventaire filtrable de toutes les cotes d'archives, couverture documentaire de la lignée directe par génération et repérage automatique des pistes prioritaires restant à consolider.
- **Journal des modifications (`/dernieres-modifications`)** : historique horodaté des lots enregistrés avec détail dépliable des fiches ajoutées ou mises à jour.
- **Partages invités par branche (`/partages` et `/invitation`)** : création par le propriétaire d'invitations en lecture seule limitées au côté `paternel` ou `maternel`, protégées par un jeton d'URL haché en SHA-256 et un code secret à 8 chiffres (verrouillage automatique après 5 tentatives erronées, révocation instantanée, mode d'aperçu propriétaire).
- **Confidentialité par défaut** : middleware global d'authentification, cookies `httpOnly`, table dédiée `personne_notes_privees` jamais exposée aux invités, en-têtes `X-Robots-Tag: noindex, nofollow, noarchive` et `robots.txt` bloquant toute indexation.

---

## Adapter le site à votre propre famille et déployer en production

1. **Identité de la personne racine** : modifiez [`lib/config-famille.ts`](./lib/config-famille.ts) (`prenomRacine`, `nomFamille`, `nomAffiche`, `idRacineDefaut`, `titreSite`, `sousTitreFamille`).
2. **Base PostgreSQL (Neon ou PostgreSQL standard)** — *recommandé pour un arbre réel dans un dépôt privé* :
   - Créez une base PostgreSQL et renseignez `DATABASE_URL` dans `.env.local` (ou utilisez `--database-url-file` avec permissions `600`).
   - Appliquez les schémas SQL :

```bash
npm run db:schema
```

   - Initialisez ou mettez à jour l'arbre via un lot validé :

```bash
npm run arbre:ecrire -- --lot templates/lot-exemple.json --dry-run
npm run arbre:ecrire -- --lot templates/lot-exemple.json
```

3. **Copies d'actes privées (Vercel Blob privé)** — *optionnel* :
   - Définissez `BLOB_READ_WRITE_TOKEN`, placez vos images nommées en minuscules (`acte-naissance-1894.png`) dans `actes-numerises/`, puis exécutez :

```bash
npm run actes:envoyer
```

4. **Déploiement Vercel** : importez votre dépôt **privé** dans Vercel, configurez `SITE_PASSWORD` (obligatoire) ainsi que `DATABASE_URL` et `BLOB_READ_WRITE_TOKEN` (optionnels), puis déployez.

---

## Commandes disponibles

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement Next.js (`http://localhost:3000`) |
| `npm run build` | Compilation de production Next.js |
| `npm start` | Lancement du serveur de production compilé |
| `npm run typecheck` | Vérification statique TypeScript (`tsc --noEmit`) |
| `npm test` | Suite complète de tests unitaires et d'intégration PostgreSQL (`PGlite`) |
| `npm run arbre:verifier -- --local` | Validation structurelle et calcul d'empreinte SHA-256 de l'arbre local |
| `npm run professions:verifier` | Vérifie que 100 % des métiers de l'arbre sont couverts par le dictionnaire |
| `npm run disposition:mesurer` | Affiche les dimensions et le nombre de cartes/unions des vues de l'arbre |
| `npm run db:schema` | Applique `db/0001_schema.sql`, `db/0002_note_privee.sql` et `db/0003_partages.sql` |
| `npm run arbre:migrer` | Migre `data/arbre.ts` vers la base PostgreSQL configurée |
| `npm run arbre:ecrire -- --lot <fichier.json>` | Valide et enregistre transactionnellement un lot d'écriture (`--dry-run` disponible) |
| `npm run actes:envoyer` | Téléverse un dossier d'images d'actes vers Vercel Blob en accès `private` |

---

## Arborescence du dépôt

```text
.
├── SKILL.md                        # Recette complète : équipe d'agents, méthode d'archives, règles de preuve
├── AGENTS.md                       # Instructions d'entrée multi-agents (Cursor, Grok Build, Codex)
├── CLAUDE.md                       # Instructions d'entrée Claude Code
├── adapters/
│   ├── grok-bot.md                 # Mise en place sous Grok Build / Cursor
│   ├── claude.md                   # Mise en place sous Claude Code
│   └── openai.md                   # Mise en place sous Codex / OpenAI Agents SDK
├── templates/
│   ├── suivi-branches.md           # Registre d'avancement des branches tenu par le coordinateur
│   ├── rapport-recherche.md        # Modèle de rapport chercheur + visa vérificateur
│   └── lot-exemple.json            # Lot JSON d'exemple pour écriture transactionnelle
├── docs/
│   └── ARCHITECTURE.md             # Architecture détaillée et diagrammes Mermaid
├── db/
│   ├── 0001_schema.sql             # Tables arbre, personnes, sources, notes, unions, fratries, journal
│   ├── 0002_note_privee.sql        # Table isolée personne_notes_privees
│   └── 0003_partages.sql           # Tables invitations et sessions_invitees
├── data/
│   ├── arbre.ts                    # Arbre fictif complet (43 personnes, 7 générations)
│   └── journal.ts                  # Journal des modifications fictif pour le mode local
├── lib/
│   ├── config-famille.ts           # Configuration centralisée du nom et de la personne racine
│   ├── layout.ts / placement.ts    # Algorithme de disposition hiérarchique sans croisement
│   ├── visibilite.ts / branche.ts  # Filtrage lignée directe, dépliements et isolation par branche
│   ├── auth.ts / partages.ts       # Sessions HMAC propriétaire et sessions invitées par branche
│   ├── archives.ts                 # Service sécurisé des copies d'actes privées ou fictives
│   ├── carte/                      # Contours France + Italie, projection Lambert, pastilles, densité
│   ├── professions/                # Dictionnaire et moteur statistique des métiers anciens
│   └── donnees/                    # Validation, décomposition SQL, transactions, exports et CLI
├── components/                     # Composants React (arbre SVG, carte, panneau, sources, stats, visionneuse)
├── app/                            # Routes Next.js App Router, API d'authentification/archives et styles CSS
├── scripts/                        # Outils CLI d'administration, de migration et de vérification
└── tests/                          # Suite de tests déterministes (géométrie, sources, auth, SQL via PGlite)
```
