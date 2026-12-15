# Adaptation Claude (Claude Code & Skills)

Ce guide connecte [`../SKILL.md`](../SKILL.md) à **Claude Code** ou aux projets Claude sans dupliquer les règles métier.

## 1. Installation comme Skill Claude Code

- **Dans ce dépôt** : `CLAUDE.md` à la racine charge directement `@SKILL.md`.
- **Comme skill global réutilisable** : créer un lien symbolique vers ce dossier dans `~/.claude/skills/genealogy-research-team/SKILL.md` :
  ```bash
  mkdir -p ~/.claude/skills/genealogy-research-team
  ln -s "$(pwd)/SKILL.md" ~/.claude/skills/genealogy-research-team/SKILL.md
  ```

## 2. Déclinaison des 4 rôles avec sous-agents (`Task` / `.claude/agents/`)

La session principale Claude incarne l'**`Agent Coordinateur`** (seul interlocuteur du propriétaire et seul autorisé à lancer `scripts/ecrire-arbre.ts` après un `oui` explicite). Elle délègue via des sous-agents isolés :

- **`chercheur-archives`** *(1 ou 2 appels `Task` en parallèle sur des branches indépendantes)* : outils de lecture et recherche web uniquement, consigne de suivre les étapes 2 à 4 de `SKILL.md` et de livrer le format `templates/rapport-recherche.md`.
- **`verificateur`** *(contexte vierge)* : reçoit la proposition du chercheur et vérifie homonymes, cohérence des âges, latin et calendrier républicain conformément à `SKILL.md`.
- **`site`** : intervient sur l'ensemble du code Next.js/TypeScript (arbre, carte, statistiques, sources, partages), lance `npm test` et `npm run build`, et s'arrête avant tout `merge`.
