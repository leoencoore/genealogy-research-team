import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { messagePour, resoudreCle } from "@/lib/donnees/cle"
import { avecTransactionNeon } from "@/lib/donnees/neon"
import { appliquerSchema } from "@/lib/donnees/sql"

async function main() {
  let fichierCle: string | undefined
  const args = process.argv.slice(2)
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--database-url-file" && args[i + 1]) {
      fichierCle = args[i + 1]
      i += 1
    }
  }

  let secret: string | undefined
  try {
    secret = resoudreCle(process.env.DATABASE_URL, fichierCle)
    const dossierDb = join(process.cwd(), "db")
    const fichiers = readdirSync(dossierDb)
      .filter((f) => f.endsWith(".sql"))
      .sort()

    await avecTransactionNeon(secret, async (client) => {
      for (const fichier of fichiers) {
        const sql = readFileSync(join(dossierDb, fichier), "utf8")
        const nb = await appliquerSchema(client, sql)
        console.log(`[schéma] ${fichier} appliqué (${nb} instructions)`)
      }
    })
  } catch (err) {
    console.error(`[erreur] ${messagePour(err, secret)}`)
    process.exit(1)
  }
}

void main()
