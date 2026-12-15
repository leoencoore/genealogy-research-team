import { arbre } from "@/data/arbre"
import { lireOptions } from "@/lib/donnees/arguments"
import { messagePour, resoudreCle } from "@/lib/donnees/cle"
import { avecTransactionNeon } from "@/lib/donnees/neon"
import { executerLot } from "@/lib/donnees/lancer"
import { lotMigration } from "@/lib/donnees/sql"

async function main() {
  let secret: string | undefined
  try {
    const options = lireOptions(process.argv.slice(2))
    secret = resoudreCle(process.env.DATABASE_URL, options.fichierCle)
    const lot = lotMigration(arbre)

    const bilan = await avecTransactionNeon(secret, (client) =>
      executerLot(client, lot, {
        dryRun: options.dryRun,
        autoriserSuppressions: true,
        dossierExports: options.dossierExports,
      }),
    )

    console.log(
      bilan.resultat.simule
        ? `[dry-run] Migration valide (${bilan.resultat.comptesApres.personnes} personnes).`
        : `[migration] Base initialisée (${bilan.resultat.comptesApres.personnes} personnes, export : ${bilan.exportChemin ?? "aucun"}).`,
    )
  } catch (err) {
    console.error(`[erreur] ${messagePour(err, secret)}`)
    process.exit(1)
  }
}

void main()
