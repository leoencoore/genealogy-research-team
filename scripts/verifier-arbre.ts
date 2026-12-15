import { arbre as arbreLocal } from "@/data/arbre"
import { messagePour, resoudreCle } from "@/lib/donnees/cle"
import { comptes } from "@/lib/donnees/comptes"
import { empreinteArbre } from "@/lib/donnees/empreinte"
import { clientNeon } from "@/lib/donnees/neon"
import { lireArbre } from "@/lib/donnees/sql"
import { validerArbre } from "@/lib/donnees/valider"

async function main() {
  const args = process.argv.slice(2)
  const localSeul = args.includes("--local") || !process.env.DATABASE_URL
  let fichierCle: string | undefined
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--database-url-file" && args[i + 1]) {
      fichierCle = args[i + 1]
      i += 1
    }
  }

  let secret: string | undefined
  try {
    if (localSeul && !fichierCle) {
      const valide = validerArbre(arbreLocal)
      const c = comptes(valide)
      console.log(
        `[vérification locale] OK — ${c.personnes} personnes, ${c.unions} unions, ${c.fratries} fratries, ${c.sources} sources (empreinte ${empreinteArbre(valide).slice(0, 12)}).`,
      )
      return
    }

    secret = resoudreCle(process.env.DATABASE_URL, fichierCle)
    const client = clientNeon(secret)
    const lu = await lireArbre(client)
    if (!lu) {
      throw new Error("Aucun arbre trouvé en base PostgreSQL.")
    }
    const c = comptes(lu)
    console.log(
      `[vérification base] OK — ${c.personnes} personnes, ${c.unions} unions, ${c.fratries} fratries, ${c.sources} sources (empreinte ${empreinteArbre(lu).slice(0, 12)}).`,
    )
  } catch (err) {
    console.error(`[erreur] ${messagePour(err, secret)}`)
    process.exit(1)
  }
}

void main()
