import { readdir, readFile } from "node:fs/promises"
import { extname, join, resolve } from "node:path"
import { put } from "@vercel/blob"
import { nomImageValide } from "@/lib/archives"

const TYPES_MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
}

async function executer() {
  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim()
  if (!token) {
    throw new Error(
      "Configurez BLOB_READ_WRITE_TOKEN pour téléverser les copies d'actes vers le stockage privé.",
    )
  }

  const dossier = resolve(process.cwd(), process.argv[2] ?? "actes-numerises")
  const fichiers = await readdir(dossier)
  let envoyes = 0

  for (const nom of fichiers.sort()) {
    if (!nomImageValide(nom)) continue
    const ext = extname(nom).toLowerCase()
    const contentType = TYPES_MIME[ext]
    if (!contentType) continue

    const octets = await readFile(join(dossier, nom))
    await put(nom, octets, {
      access: "private",
      addRandomSuffix: false,
      contentType,
      token,
    })
    envoyes += 1
    console.log(`Acte privé téléversé : ${nom}`)
  }

  console.log(`${envoyes} document(s) envoyé(s) dans le stockage privé.`)
}

executer().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err))
  process.exitCode = 1
})
