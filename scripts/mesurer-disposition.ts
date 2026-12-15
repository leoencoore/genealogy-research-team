import { arbre } from "@/data/arbre"
import { calculerDisposition } from "@/lib/layout"
import { arbreVisible, idsVisibles } from "@/lib/visibilite"

for (const mode of ["lignee", "complet"] as const) {
  const sous = arbreVisible(arbre, idsVisibles(arbre, mode, []))
  const d = calculerDisposition(sous)
  console.log(
    `[${mode}] ${d.cartes.length} cartes · ${d.unions.length} unions · ${Math.round(d.largeur)}×${Math.round(d.hauteur)} px`,
  )
}
