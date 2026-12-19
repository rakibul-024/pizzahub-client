import { readFile, writeFile } from "node:fs/promises"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const appDirectory = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const repositoryRoot = resolve(appDirectory, "../..")
const rootEnvPath = resolve(repositoryRoot, ".env")
const appEnvPath = resolve(appDirectory, ".env.local")
const publicKeys = ["NEXT_PUBLIC_API_URL", "NEXT_PUBLIC_IMGBB_API_KEY"]

let rootEnv
try {
  rootEnv = await readFile(rootEnvPath, "utf8")
} catch (error) {
  if (error instanceof Error && "code" in error && error.code === "ENOENT") {
    console.warn("Root .env not found; configure apps/web/.env.local or process environment.")
  } else {
    throw error
  }
}

if (rootEnv) {
  const lines = rootEnv.split(/\r?\n/)
  const publicEntries = publicKeys.flatMap((key) => {
    const entry = lines.find((line) => new RegExp(`^\\s*${key}\\s*=`).test(line))
    return entry ? [entry.trim()] : []
  })

  if (publicEntries.length > 0) {
    await writeFile(
      appEnvPath,
      `# Generated from the repository root .env; only browser-safe keys are copied.\n${publicEntries.join("\n")}\n`,
      "utf8",
    )
    console.log(`Synchronized ${publicEntries.length} public environment value(s) for Next.js.`)
  } else {
    console.warn("No NEXT_PUBLIC_* keys found in the repository root .env.")
  }
}
