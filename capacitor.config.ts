import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.reeju.healthtracker',
  appName: 'Health tracker',
  webDir: 'dist',
  // Everything the app needs is inside it. It never loads a website.
  // Older engines cannot run the PDF reader. Phones update theirs through Google Play.
  android: { minWebViewVersion: 120 },
  server: { errorPath: 'update.html' },
  plugins: { SystemBars: { style: 'LIGHT' } },
}

export default config
