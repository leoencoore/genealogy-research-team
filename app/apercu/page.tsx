import { notFound } from "next/navigation"
import { ApercuFixture } from "@/components/ApercuFixture"
import { ArbreView } from "@/components/ArbreView"
import { arbre } from "@/data/arbre"
import "../arbre.css"

export default function PageApercu() {
  if (process.env.NODE_ENV === "production") {
    notFound()
  }
  return (
    <div>
      <ApercuFixture active="Famille fictive Moreau — Valenti (43 personnes)" />
      <ArbreView arbre={arbre} role="proprietaire" />
    </div>
  )
}
