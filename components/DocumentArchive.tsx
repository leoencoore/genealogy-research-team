import { IconeActe } from "@/components/Icones"
import type { SourceAffichee } from "@/lib/sources"

const LIBELLES_TYPE: Record<NonNullable<SourceAffichee["type"]>, string> = {
  "etat-civil": "État civil",
  paroissial: "Registre paroissial",
  matricule: "Registre matricule",
  insee: "Fichier INSEE",
  mention: "Mention marginale",
  autre: "Document d'archive",
}

export function DocumentArchive({ type = "autre", depot }: { type?: SourceAffichee["type"]; depot?: string }) {
  return (
    <span className="carte-source-etiquette">
      <IconeActe taille={13} />
      <span>{LIBELLES_TYPE[type] ?? "Archive"}</span>
      {depot ? <span>· {depot}</span> : null}
    </span>
  )
}
