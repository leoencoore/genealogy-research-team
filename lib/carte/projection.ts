/**
 * Même projection que les contours SVG : conique conforme, parallèles 44° et 49°,
 * méridien 3° est. Le cadrage est celui qui aligne les départements simplifiés
 * d'IGN (france-geojson) sur les tracés déjà dessinés : origine (10, 12),
 * étendue 840 × 780. Le site ne charge pas d3-geo ; l'échelle et la translation
 * ci-dessous reproduisent ce cadrage.
 */
const DEGRES = Math.PI / 180
const PARALLELE_SUD = 44 * DEGRES
const PARALLELE_NORD = 49 * DEGRES
const ROTATION_MERIDIEN = -3 * DEGRES
const ECHELLE = 4683.222677356542
const TRANSLATION_X = 450.39286021499026
const TRANSLATION_Y = 4594.507824708759

function tangenteMoitiee(latitude: number): number {
  return Math.tan((Math.PI / 2 + latitude) / 2)
}

const COSINUS_SUD = Math.cos(PARALLELE_SUD)
const EXPOSANT =
  Math.log(COSINUS_SUD / Math.cos(PARALLELE_NORD)) /
  Math.log(tangenteMoitiee(PARALLELE_NORD) / tangenteMoitiee(PARALLELE_SUD))
const FACTEUR = (COSINUS_SUD * Math.pow(tangenteMoitiee(PARALLELE_SUD), EXPOSANT)) / EXPOSANT

export interface PointCarte {
  x: number
  y: number
}

/** Longitude et latitude WGS84, en degrés, vers le plan du SVG. */
export function projeter(longitude: number, latitude: number): PointCarte {
  const lambda = longitude * DEGRES + ROTATION_MERIDIEN
  const phi = latitude * DEGRES
  const rayon = FACTEUR / Math.pow(tangenteMoitiee(phi), EXPOSANT)
  const projeteX = rayon * Math.sin(EXPOSANT * lambda)
  const projeteY = FACTEUR - rayon * Math.cos(EXPOSANT * lambda)
  return {
    x: TRANSLATION_X + ECHELLE * projeteX,
    y: TRANSLATION_Y - ECHELLE * projeteY,
  }
}
