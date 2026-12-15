import { EnteteSite } from "@/components/EnteteSite"
import type { RoleAcces } from "@/lib/auth"

export function ArbreIndisponible({
  role = "proprietaire",
  message,
}: {
  role?: RoleAcces
  message?: string
}) {
  return (
    <div>
      <EnteteSite role={role} />
      <main className="journal-conteneur">
        <div className="journal-carte">
          <h1 className="journal-resume">Arbre momentanément indisponible</h1>
          <p style={{ margin: "0.5rem 0 0", color: "var(--encre-douce)" }}>
            {message ??
              "Impossible de charger les données généalogiques. Vérifiez la connexion à la base de données ou le fichier local."}
          </p>
        </div>
      </main>
    </div>
  )
}
