// Personal AI context is welcome in a contributor's branch, but it must not reach main. See AGENTS.md.
import { execFileSync } from 'node:child_process'

const personal = [
  /(^|\/)\.(ai|aider[^/]*|claude|codex|context|continue|cursor|gemini|roo|windsurf)(\/|$)/i,
  /(^|\/)(\.cursorrules|\.windsurfrules|GEMINI\.md|copilot-instructions\.md)$/i,
  /\.local\.(md|json)$/i,
  /.+\/(AGENTS|CLAUDE)\.md$/i,
  /\.pdf$/i,
  /health-tracker-backup-.*\.json$/i,
]
const files = execFileSync('git', ['ls-files'], { encoding: 'utf8' }).split('\n')
const found = files.filter((f) => personal.some((p) => p.test(f)))
if (found.length) {
  console.error(`Remove these before merging into main:\n  ${found.join('\n  ')}\nShared context belongs in AGENTS.md.`)
  process.exit(1)
}
console.log('Nothing personal is on its way into main.')
