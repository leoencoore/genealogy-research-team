const FUSEAU = "Europe/Paris"

function parties(date: Date): Record<string, string> {
  const format = new Intl.DateTimeFormat("fr-FR", {
    timeZone: FUSEAU,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    timeZoneName: "longOffset",
  })
  const table: Record<string, string> = {}
  for (const part of format.formatToParts(date)) {
    if (part.type !== "literal") table[part.type] = part.value
  }
  return table
}

export function horlogeParis(date: Date = new Date()): { compact: string; iso: string } {
  const p = parties(date)
  const decalage = (p.timeZoneName ?? "GMT+00:00").replace(/^GMT/, "") || "+00:00"
  return {
    compact: `${p.year}${p.month}${p.day}-${p.hour}${p.minute}${p.second}`,
    iso: `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}${decalage}`,
  }
}

export function formaterQuand(quand: string | Date): string {
  const date = typeof quand === "string" ? new Date(quand) : quand
  if (Number.isNaN(date.getTime())) return String(quand)
  const jour = new Intl.DateTimeFormat("fr-FR", {
    timeZone: FUSEAU,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date)
  const heure = new Intl.DateTimeFormat("fr-FR", {
    timeZone: FUSEAU,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date)
  return `${jour} à ${heure}`
}
