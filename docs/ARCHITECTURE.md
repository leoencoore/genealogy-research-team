# Architecture de l'équipe d'agents et du site

Ce document décrit le fonctionnement conjoint de l'organisation d'agents généalogiques et de l'application web qui présente et protège l'arbre familial.

---

## 1. Vue d'ensemble (flux d'information et de contrôle)

```mermaid
flowchart TB
  Proprietaire(["Propriétaire de l'arbre"])

  subgraph Equipe["Équipe d'agents généalogiques"]
    Coord["Agent Coordinateur<br/>(seul habilité à écrire l'arbre)"]
    Chercheur1["Chercheur d'Archives A<br/>(ex. branche paternelle)"]
    Chercheur2["Chercheur d'Archives B<br/>(ex. branche maternelle — optionnel)"]
    Verif["Agent Vérificateur<br/>(contre-lecture indépendante)"]
    SiteAgent["Agent Site<br/>(UI, carte, SQL, tests, PR)"]
  end

  subgraph Archives["Sources publiques en ligne"]
    AD["Archives départementales & municipales<br/>État civil, registres paroissiaux, recensements"]
    Mil["Matricules militaires, Grand Mémorial,<br/>INSEE matchID, Portale Antenati"]
  end

  subgraph Stockage["Persistance & mode local"]
    Lot["Lot JSON validé<br/>{ par_qui, quoi, arbre }"]
    Local["Mode local immédiat<br/>data/arbre.ts + fac-similés PNG"]
    Neon[("PostgreSQL / Neon<br/>arbre + journal + notes privées + invitations")]
    Blob[("Vercel Blob privé<br/>copies d'actes numérisées")]
  end

  subgraph App["Application Next.js 15"]
    MW["Middleware & contrôle d'accès<br/>HMAC propriétaire / Jeton invité par branche"]
    Vues["Vues : Arbre SVG · Carte FR/IT · Statistiques<br/>Registre des sources · Modifications · Partages"]
    ApiActes["Route /api/archives/[nom]<br/>Vérification de session et de branche"]
  end

  Proprietaire <-->|"1. Pistes & accord explicite ('oui' / 'merge')"| Coord
  Coord -->|"2. Missions bornées"| Chercheur1
  Coord -.->|"2b. Mission parallèle"| Chercheur2
  Chercheur1 & Chercheur2 -->|"Consultation registres"| AD & Mil
  Chercheur1 & Chercheur2 -->|"3. Rapports + cotes + vues + captures"| Verif
  Verif -->|"Relecture indépendante des actes"| AD & Mil
  Verif -->|"4. Rapport visé (prouve / probable / inconnu)"| Coord
  Coord -->|"5. npm run arbre:ecrire (--dry-run puis commit)"| Lot
  Lot --> Neon
  Coord -->|"Téléversement actes"| Blob
  Coord -->|"Demandes d'évolution UI/carte"| SiteAgent
  SiteAgent -->|"Branche dédiée + tests + PR ouverte"| App
  Local -.->|"Repli automatique si DATABASE_URL absent"| MW
  Neon --> MW
  MW --> Vues
  Blob --> ApiActes
  Vues --> ApiActes
```

---

## 2. Séparation des rôles et garanties documentaires

### Unicité de l'écriture dans l'arbre
Un seul acteur — l'**Agent Coordinateur** — écrit dans la base ou met à jour le fichier de référence, toujours après :
1. un rapport sourcé d'un **Chercheur d'Archives** ;
2. le visa contradictoire de l'**Agent Vérificateur** sur chaque acte primaire ;
3. le **`oui` explicite** du propriétaire ;
4. une simulation transactionnelle (`--dry-run`) vérifiant l'intégrité référentielle et l'absence de suppression involontaire.

Cette séparation élimine tout conflit d'écriture lorsque deux chercheurs explorent simultanément deux branches distinctes.

### Écriture transactionnelle vérifiée (`lib/donnees/sql.ts`)
Lorsqu'un lot est appliqué via `appliquerLot` :
1. Le schéma complet de l'arbre est validé par `validerArbre` (unicité des identifiants, cohérence des générations, existence des partenaires d'union et membres de fratrie, validité des noms d'images et URLs).
2. La note éventuelle `notePrivee` est extraite par `preparerLot` afin de ne jamais figurer dans les tables publiques de l'arbre ; elle est stockée séparément dans `personne_notes_privees`.
3. Dans une même transaction SQL (`BEGIN ... COMMIT`), l'état précédent est comparé au nouvel état (`decrireModification`) : toute suppression de personne, d'union ou de fratrie bloque la transaction sauf présence explicite du drapeau `--autoriser-suppressions`.
4. Après insertion, l'arbre complet est relu depuis les tables SQL et comparé champ par champ (`strictementEgal`) ainsi que par empreinte SHA-256 canonique (`empreinteArbre`) avant validation finale et écriture dans `journal_modifications`.

---

## 3. Algorithme de disposition de l'arbre sans croisement (`lib/placement.ts` & `lib/layout.ts`)

L'arbre généalogique n'utilise pas de graphe de forces générique : il calcule une disposition déterministe adaptée aux conventions généalogiques :

1. ** Groupement par génération** : chaque génération occupe une bande horizontale dédiée (Génération I en haut ou selon le sens de lecture vers les ancêtres, avec espacement vertical réservé aux rails de filiation).
2. **Blocs familiaux insécables** : les partenaires d'une union sont placés côte à côte et centrés par rapport à leurs ascendants ou enfants afin que les traits d'union restent horizontaux chaque fois que possible, avec piste de détour dédiée (`detourY`) en cas d'unions multiples.
3. **Pistes horizontales étagées (`railY`)** : lorsque plusieurs unions d'une même génération ont des enfants, les barres horizontales de répartition des enfants sont décalées sur des hauteurs distinctes pour empêcher toute superposition ou intersection de traits verticaux/horizontaux.
4. **Zoom sémantique continu (`lib/espacement.ts`)** : l'écartement entre cartes s'adapte par paliers au facteur de zoom tout en préservant l'ancrage visuel autour de la personne consultée lors du dépliement d'une branche collatérale (`lib/cadrage.ts`).

La suite `tests/croisements.test.ts` vérifie géométriquement l'absence de toute collision de cartes et de tout croisement strict de segments en mode *Lignée directe*, en mode *Arbre complet* et pour chaque branche dépliée individuellement.

---

## 4. Cartographie unifiée France + Italie + outre-mer (`lib/carte/`)

La vue `/carte` projette dans un même repère SVG (`CADRE_CARTE : -6 -6 1444 1276`) :
- les **13 régions** et **96 départements** de France métropolitaine (`contours-regions.ts`, `contours-departements.ts`) ;
- les **20 régions** et **110 provinces** italiennes (`contours-regions-italie.ts`, `contours-provinces-italie.ts`) pour représenter sans couture les branches transalpines ;
- un **encart dédié** pour l'outre-mer et les territoires hors cadre métropolitain/italien.

Trois niveaux de lecture s'enchaînent automatiquement selon le zoom (`palier`) :
- `k < 1.35` : choroplèthe par régions et pastilles fusionnées par proximité écran (`regrouperPastilles`) ;
- `1.35 <= k < 2.6` : choroplèthe par départements français et provinces italiennes ;
- `k >= 2.6` : communes détaillées avec placement d'étiquettes par ordre de poids sans collision (`placerEtiquettes`), complété en option par une couche de chaleur Canvas (`CarteChaleur`).

---

## 5. Sécurité, confidentialité et partages par branche

### Deux niveaux de session
1. **Session propriétaire (`COOKIE_NOM`)** : jeton HMAC-SHA256 dérivé de `SITE_PASSWORD` avec comparaison en temps constant (`timingSafeEqual`). Donne accès à tout l'arbre, à la note privée de la personne racine et à l'administration `/partages`.
2. **Session invitée (`COOKIE_INVITE`)** : créée après validation sur `/invitation?token=...` d'un jeton d'invitation et d'un code à 8 chiffres. En base PostgreSQL (`db/0003_partages.sql`), seuls les condensats SHA-256 (`token_hash`, `code_hash` salé, `jeton_hash`) sont stockés. Cinq tentatives erronées en moins de 15 minutes verrouillent l'invitation.

### Isolation stricte des branches invitées (`lib/branche.ts` & `lib/archives.ts`)
Lorsqu'une session invitée (ou l'aperçu propriétaire) cible le côté `paternel` ou `maternel` :
- `filtrerBranche(arbre, cote)` ne retient que la personne racine, ses descendants éventuels, ses deux parents directs et les ascendants/collatéraux du seul côté autorisé ; toutes les autres fiches, unions et fratries sont exclues côté serveur avant rendu React.
- `chargerNotePrivee` n'est jamais appelé pour un invité ni en mode aperçu.
- `/api/archives/[nom]` vérifie que l'image demandée est effectivement référencée par au moins une personne appartenant au sous-arbre filtré de la branche autorisée ; toute autre image renvoie `404` avec `Cache-Control: private, no-store`.
