import { neon, Pool } from "@neondatabase/serverless"
import type { ClientSql } from "@/lib/donnees/modele"

export function clientNeon(databaseUrl: string): ClientSql {
  const executer = neon(databaseUrl)
  return {
    async query(sql, params = []) {
      const lignes = await executer.query(sql, [...params])
      return { rows: lignes as Record<string, unknown>[] }
    },
  }
}

export async function avecTransactionNeon<T>(
  databaseUrl: string,
  action: (client: ClientSql) => Promise<T>,
): Promise<T> {
  const pool = new Pool({ connectionString: databaseUrl, max: 1 })
  const connexion = await pool.connect()
  const client: ClientSql = {
    async query(sql, params = []) {
      const reponse = await connexion.query(sql, [...params])
      return { rows: reponse.rows as Record<string, unknown>[] }
    },
  }
  try {
    return await action(client)
  } finally {
    connexion.release()
    await pool.end()
  }
}
