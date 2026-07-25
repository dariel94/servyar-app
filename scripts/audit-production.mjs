import { spawnSync } from 'node:child_process'

const allowedAdvisories = new Map([
  [
    'GHSA-QWWW-VCR4-C8H2',
    'Afecta React Router en modo RSC/Server Actions; ServYar es una SPA de Vite sin RSC ni SSR.',
  ],
])

const npmCli = process.env.npm_execpath
const command = npmCli ? process.execPath : process.platform === 'win32' ? 'npm.cmd' : 'npm'
const args = npmCli
  ? [npmCli, 'audit', '--omit=dev', '--audit-level=high', '--json']
  : ['audit', '--omit=dev', '--audit-level=high', '--json']
const result = spawnSync(command, args, {
  encoding: 'utf8',
  shell: !npmCli && process.platform === 'win32',
})

if (!result.stdout) {
  console.error(result.error?.message || result.stderr || 'npm audit no devolvió un informe.')
  process.exit(result.status || 1)
}

let report
try {
  report = JSON.parse(result.stdout)
} catch {
  console.error('No se pudo interpretar el informe JSON de npm audit.')
  console.error(result.stderr)
  process.exit(1)
}

const vulnerabilities = report.vulnerabilities ?? {}

function advisoryId(via) {
  const match = via.url?.match(/GHSA-[\w-]+/i)
  return match?.[0]?.toUpperCase()
}

function isExplicitlyAllowed(packageName, visited = new Set()) {
  if (visited.has(packageName)) return false

  const vulnerability = vulnerabilities[packageName]
  if (!vulnerability) return false

  const nextVisited = new Set(visited)
  nextVisited.add(packageName)

  return vulnerability.via.every((via) => {
    if (typeof via === 'string') {
      return isExplicitlyAllowed(via, nextVisited)
    }

    const id = advisoryId(via)
    return id ? allowedAdvisories.has(id) : false
  })
}

const unapproved = Object.keys(vulnerabilities).filter(
  (packageName) => !isExplicitlyAllowed(packageName),
)

if (unapproved.length > 0) {
  console.error('Se detectaron vulnerabilidades de producción no exceptuadas:')
  for (const packageName of unapproved) {
    const vulnerability = vulnerabilities[packageName]
    console.error(`- ${packageName}: ${vulnerability.severity}`)
  }
  process.exit(1)
}

if (Object.keys(vulnerabilities).length === 0) {
  console.log('Auditoría de producción sin vulnerabilidades conocidas.')
  process.exit(0)
}

console.log('Auditoría de producción aprobada con excepciones explícitas:')
for (const [id, reason] of allowedAdvisories) {
  console.log(`- ${id}: ${reason}`)
}
