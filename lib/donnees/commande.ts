import { lireOptions, type OptionsCli } from "@/lib/donnees/arguments"
import { messagePour, resoudreCle } from "@/lib/donnees/cle"
import { ErreurExport } from "@/lib/donnees/erreurs"

export async function commande(
  argv: string[],
  usage: string,
  action: (cle: string, options: OptionsCli) => Promise<void>,
) {
  if (argv.includes("--help") || argv.includes("-h")) {
    console.log(usage)
    return
  }
  let cle = ""
  try {
    const options = lireOptions(argv)
    cle = resoudreCle(process.env.DATABASE_URL, options.fichierCle)
    await action(cle, options)
  } catch (error) {
    if (error instanceof ErreurExport) {
      console.error("Les données sont écrites en base, mais l'export local a échoué.")
    }
    console.error(messagePour(error, cle || undefined))
    process.exitCode = 1
  }
}
