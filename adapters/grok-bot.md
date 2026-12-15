# Adaptation Grok Bot (Multi-agents persistants)

Ce guide câble les 4 rôles définis dans [`../SKILL.md`](../SKILL.md) sur **Grok Bot** (ou toute plateforme permettant plusieurs agents persistants avec stores dédiés), sans répéter la recette.

## 1. Topologie des agents et des stores

Créer **4 agents** qui chargent tous [`../SKILL.md`](../SKILL.md) comme skill principal :

1. **`Agent Coordinateur`** *(point d'entrée unique du propriétaire)*
   - **Store privé exclusif** (ex. `/cursor/stores/self` du Coordinateur, permissions `700`/`600`) contenant :
     - `arbre-prive.json` (incluant `notePrivee`),
     - `exports/arbre-YYYYMMDD-HHMMSS.json` (sauvegardes séquentielles),
     - `database-url` (`chmod 600`, jamais affiché).
   - **Store partagé d'équipe** : le Coordinateur y publie `arbre-lecture.json` (expurgé de `notePrivee`), `suivi-branches.md` (copié depuis `../templates/suivi-branches.md`) et lit `rapports/`.
2. **`Chercheur d'Archives`** *(1 instance par défaut, doublable en 2 workers parallèles via `CreateAgent` lors de recherches indépendantes)*
   - Accès en **lecture** à `arbre-lecture.json` et `suivi-branches.md`, écriture uniquement dans `rapports/AAAA-MM-JJ-<sujet>.md` (modèle `../templates/rapport-recherche.md`).
   - Reçoit du Coordinateur un mandat borné (une sous-branche, une piste familiale ou un fonds d'archives précis).
3. **`Agent Vérificateur`** *(contexte court, invoqué à la demande ou avant validation délicate)*
   - Reçoit uniquement le lot proposé et les transcriptions/liens d'actes, sans l'historique de recherche du chercheur afin d'éviter tout biais de confirmation.
4. **`Agent Site`** *(agent unique pour tout le dépôt Next.js : arbre, carte, statistiques, sources, journal, partages)*
   - Travaille sur sa propre branche Git, exécute `npm test`, `npm run typecheck`, `npm run build` et `npx tsx scripts/mesurer-disposition.ts`, ouvre la PR et attend le `merge` explicite du propriétaire.
   - Si plusieurs workers tournent sur la même machine (`same_vm`), isoler chaque chantier par `git worktree add`.

## 2. Routine hebdomadaire (étape 7 de `SKILL.md`)

Uniquement après accord explicite du propriétaire, configurer une automatisation dominicale rattachée à l'`Agent Coordinateur` qui lit la piste bloquée la plus ancienne dans `suivi-branches.md`, délègue une passe ciblée au `Chercheur d'Archives`, met à jour la piste et poste un unique message de 3 lignes (trouvaille, source, prochaine piste).
