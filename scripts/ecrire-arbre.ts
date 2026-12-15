import { readFileSync } from "node:fs"
import { lireLotJson, lireOptions } from "@/lib/donnees/arguments"
import { messagePour, resoudreCle } from "@/lib/donnees/cle"
import { avecTransactionNeon } from "@/lib/donnees/neon"
import { executerLot } from "@/lib/donnees/lancer"

async function main() {
  let secret: string | undefined
  try {
    const options = lireOptions(process.argv.slice(2))
    if (!options.lot) {
      throw new Error("Paramètre --lot <chemin.json> obligatoire.")
    }
    secret = resoudreCle(process.env.DATABASE_URL, options.fichierCle)
    const texte = readFileSync(options.lot, "utf8")
    const lot = lireLotJson(texte, { parQui: options.parQui, quoi: options.quoi })

    const bilan = await avecTransactionNeon(secret, (client) =>
      executerLot(client, lot, {
        dryRun: options.dryRun,
        autoriserSuppressions: options.autoriserSuppressions,
        dossierExports: options.dossierExports,
      }),
    )

    console.log(
      bilan.resultat.simule
        ? `[dry-run] Lot valide (${bilan.resultat.comptesApres.personnes} personnes, empreinte ${bilan.resultat.empreinteApres.slice(0, 12)}).`
        : `[écriture] Lot enregistré (${bilan.resultat.comptesApres.personnes} personnes, export : ${bilan.exportChemin ?? "aucun"}).`,
    )
  } catch (err) {
    console.error(`[erreur] ${messagePour(err, secret)}`)
    process.exit(1)
  }
}

void main()
