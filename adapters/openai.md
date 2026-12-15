# Adaptation OpenAI (Codex, ChatGPT, API) & Agents mono-session

Ce guide applique [`../SKILL.md`](../SKILL.md) aux outils lisant `AGENTS.md` (**OpenAI Codex**) ou fonctionnant dans une conversation unique (**ChatGPT**, **OpenAI Assistants**, agents locaux).

## 1. OpenAI Codex (`AGENTS.md`)

Codex charge automatiquement [`../AGENTS.md`](../AGENTS.md) à la racine, qui pointe vers [`../SKILL.md`](../SKILL.md) :
- Pour paralléliser deux pistes de recherche ou isoler un chantier web (`Agent Site`), lancer des tâches Codex distinctes (ou des `git worktree`) en précisant le rôle en tête de prompt : `Rôle actif : Chercheur d'Archives (voir SKILL.md)`.
- Seule la session `Agent Coordinateur` exécute `scripts/ecrire-arbre.ts` après validation explicite (`oui`) du propriétaire.

## 2. Fonctionnement en agent unique (bascule de casquettes)

Quand la plateforme ne dispose ni de multi-agents ni de sous-agents, un seul agent joue successivement les 4 rôles de [`../SKILL.md`](../SKILL.md) en affichant sa casquette active :

1. **`[CHERCHEUR]`** : mène la recherche demandée, remplit le tableau d'actes sourcé et prépare la mise à jour de `suivi-branches.md` — **sans modifier l'arbre**.
2. **`[VÉRIFICATEUR]`** : relit de façon contradictoire la trouvaille (homonymes, âges des parents, calendrier républicain, mots manuscrits douteux).
3. **`[COORDINATEUR — ATTENTE DU OUI]`** : présente le récapitulatif clair au propriétaire et **s'arrête** jusqu'au `oui` explicite avant d'écrire et d'exporter la sauvegarde séquentielle.
4. **`[SITE — ATTENTE DU MERGE]`** : modifie le code applicatif (arbre, carte, statistiques, sources, partages), fait passer `npm test` et `npm run build`, ouvre la PR et **s'arrête** jusqu'au `merge` explicite.
