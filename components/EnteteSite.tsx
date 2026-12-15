"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Blason } from "@/components/Blason"
import type { RoleAcces } from "@/lib/auth"
import { CONFIG_FAMILLE } from "@/lib/config-famille"

const LIENS_COMMUNS = [
  { href: "/", libelle: "Arbre" },
  { href: "/carte", libelle: "Carte" },
  { href: "/statistiques", libelle: "Statistiques" },
  { href: "/sources", libelle: "Sources" },
  { href: "/dernieres-modifications", libelle: "Modifications" },
] as const

export function EnteteSite({ role = "proprietaire" }: { role?: RoleAcces }) {
  const pathname = usePathname()
  const router = useRouter()

  async function deconnecter() {
    await fetch("/api/logout", { method: "POST" })
    router.push("/login")
    router.refresh()
  }

  return (
    <header className="entete-site">
      <Link href="/" className="entete-marque">
        <Blason className="entete-blason" />
        <span className="entete-titres">
          <span className="entete-titre">Arbre généalogique</span>
          <span className="entete-famille">{CONFIG_FAMILLE.nomAffiche}</span>
        </span>
      </Link>

      <nav className="entete-nav" aria-label="Navigation principale">
        {LIENS_COMMUNS.map((lien) => {
          const actif = lien.href === "/" ? pathname === "/" : pathname.startsWith(lien.href)
          return (
            <Link
              key={lien.href}
              href={lien.href}
              className="entete-lien"
              aria-current={actif ? "page" : undefined}
            >
              {lien.libelle}
            </Link>
          )
        })}
        {role === "proprietaire" && (
          <Link
            href="/partages"
            className="entete-lien"
            aria-current={pathname.startsWith("/partages") ? "page" : undefined}
          >
            Partages
          </Link>
        )}
        <button type="button" className="entete-sortie" onClick={deconnecter}>
          Sortir
        </button>
      </nav>
    </header>
  )
}
