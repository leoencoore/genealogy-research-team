# Instructions Agent (`AGENTS.md`)

La recette complète de l'équipe de recherche généalogique et du site familial se trouve dans **[`SKILL.md`](./SKILL.md)** (source unique de vérité — ne pas dupliquer ses règles ici). L'architecture technique du site est documentée dans **[`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)**.

## Routage rapide selon la tâche

1. **Avant toute action**, lire [`SKILL.md`](./SKILL.md) et identifier le rôle actif parmi les 4 rôles de l'équipe :
   - `Agent Coordinateur` : point d'entrée unique du propriétaire, seul autorisé à préparer et exécuter une écriture de données après un **« oui »** explicite.
   - `Chercheur d'Archives` : exploration d'archives en lecture seule, production de tableaux d'actes sourcés (`templates/rapport-recherche.md`) et propositions de suivi (`templates/suivi-branches.md`).
   - `Agent Vérificateur` : audit contradictoire à contexte vierge (homonymes, dates, latin, calendrier républicain).
   - `Agent Site` : développement Next.js 15 (arbre, carte, statistiques, sources, journal, partages), tests (`npm test`) et build (`npm run build`), sans toucher aux données familiales réelles ni merger sans le mot **« merge »**.
2. **Confidentialité dépôt public** : ce dépôt étant public, n'y commiter **aucune** donnée familiale réelle, aucune information personnelle sur le propriétaire, aucune capture d'acte réelle, aucun identifiant d'infrastructure ni aucun secret.
3. **Adaptation spécifique à votre outil** : voir [`adapters/grok-bot.md`](./adapters/grok-bot.md), [`adapters/claude.md`](./adapters/claude.md) ou [`adapters/openai.md`](./adapters/openai.md).
