// Puts the fonts and image decoders that PDFs may need inside the app, so they work offline.
import { cpSync, rmSync } from 'node:fs'

rmSync('public/pdfjs', { recursive: true, force: true })
for (const part of ['cmaps', 'iccs', 'standard_fonts', 'wasm']) {
  cpSync(`node_modules/pdfjs-dist/${part}`, `public/pdfjs/${part}`, { recursive: true })
}
