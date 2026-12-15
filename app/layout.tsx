import "@fontsource/cormorant-garamond/500.css"
import "@fontsource/cormorant-garamond/600.css"
import "@fontsource/cormorant-garamond/700.css"
import "@fontsource/eb-garamond/400.css"
import "@fontsource/eb-garamond/500.css"
import "@fontsource/eb-garamond/600.css"
import type { Metadata, Viewport } from "next"
import type { CSSProperties, ReactNode } from "react"
import { CONFIG_FAMILLE } from "@/lib/config-famille"
import "./globals.css"
import "./entete.css"
import "./fiche.css"
import "./arbre.css"
import "./carte/carte.css"
import "./statistiques.css"
import "./sources/sources.css"
import "./dernieres-modifications/journal.css"
import "./partages/partages.css"
import "./login/connexion.css"

export const metadata: Metadata = {
  title: CONFIG_FAMILLE.titreSite,
  description: CONFIG_FAMILLE.descriptionSite,
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f5efe4",
}

const variablesPolices: CSSProperties = {
  ["--font-titre" as string]: '"Cormorant Garamond"',
  ["--font-texte" as string]: '"EB Garamond"',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" style={variablesPolices}>
      <body>{children}</body>
    </html>
  )
}
