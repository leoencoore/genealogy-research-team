import { arbre } from "@/data/arbre"
import { calculerStatistiques } from "@/lib/professions/analyser"

const stats = calculerStatistiques(arbre)
if (stats.inconnus.length > 0) {
  console.error("Professions non reconnues dans le dictionnaire :")
  for (const inc of stats.inconnus) {
    console.error(`  - ${inc.id} : "${inc.segment}" (brut: "${inc.brut}")`)
  }
  process.exitCode = 1
} else {
  console.log(
    `Dictionnaire des métiers à jour : ${stats.renseignees} personnes classées dans ${stats.metiersDistincts} métiers canoniques (0 inconnu).`,
  )
}
