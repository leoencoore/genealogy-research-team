import { EnteteSite } from "@/components/EnteteSite"
import { JournalEntree } from "@/components/JournalEntree"
import { lireAcces } from "@/lib/acces"
import { chargerJournal } from "@/lib/donnees/charger"

export const dynamic = "force-dynamic"

export default async function PageDernieresModifications() {
  const [acces, entrees] = await Promise.all([lireAcces(), chargerJournal()])
  const role = acces.proprietaire ? "proprietaire" : "invite"

  return (
    <div>
      <EnteteSite role={role} />
      <main className="page-journal">
        <header className="journal-entete">
          <h1 className="journal-titre">Dernières modifications</h1>
          <p className="journal-intro">
            Historique chronologique des lots validés et enregistrés dans l&apos;arbre familial.
          </p>
        </header>

        {entrees.length === 0 ? (
          <p className="sources-vide">Aucune modification enregistrée pour le moment.</p>
        ) : (
          <ol className="journal-liste">
            {entrees.map((entree) => (
              <JournalEntree key={entree.id} entree={entree} />
            ))}
          </ol>
        )}
      </main>
    </div>
  )
}
