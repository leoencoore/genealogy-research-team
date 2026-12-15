import { EnteteSite } from "@/components/EnteteSite"
import { Partages } from "@/app/partages/Partages"
import { exigerProprietaire } from "@/lib/acces"
import { baseConfiguree, listerInvitations } from "@/lib/partages"

export const dynamic = "force-dynamic"

export default async function PagePartages() {
  const [acces, invitations] = await Promise.all([exigerProprietaire(), listerInvitations()])

  return (
    <div className="page-partages">
      <EnteteSite role="proprietaire" />
      <Partages
        invitationsInitiales={invitations}
        persistanceActive={baseConfiguree()}
        apercuActuel={acces.apercu}
      />
    </div>
  )
}
