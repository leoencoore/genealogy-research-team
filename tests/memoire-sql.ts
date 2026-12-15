import { readFileSync } from "node:fs"
import { join } from "node:path"
import { PGlite } from "@electric-sql/pglite"
import type { ClientSql } from "@/lib/donnees/modele"
import { appliquerSchema } from "@/lib/donnees/sql"

export async function creerBaseMemoire(): Promise<{
  client: ClientSql
  fermer: () => Promise<void>
}> {
  const pg = new PGlite()
  const client: ClientSql = {
    async query(sql, params = []) {
      const res = await pg.query(sql, [...params])
      return { rows: res.rows as Record<string, unknown>[] }
    },
  }

  for (const nom of ["0001_schema.sql", "0002_note_privee.sql", "0003_partages.sql"]) {
    const sql = readFileSync(join(process.cwd(), "db", nom), "utf8")
    await appliquerSchema(client, sql)
  }

  return {
    client,
    fermer: async () => {
      await pg.close()
    },
  }
}
