import { Capacitor } from '@capacitor/core'
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'
import type { Day } from './dates.ts'
import type { AppState } from './types.ts'

/** Save the data outside the app, so that it survives removing the app. Returns what to tell the owner. */
export async function saveBackup(state: AppState, today: Day): Promise<string> {
  const time = new Date().toTimeString().slice(0, 8).replace(/:/g, '')
  const file = { path: `health-tracker-backup-${today}-${time}.json`, data: JSON.stringify(state), encoding: Encoding.UTF8 }
  if (Capacitor.getPlatform() === 'android') {
    try {
      // Android's file picker always lists Downloads, so the backup is easy to find again.
      await Filesystem.writeFile({ ...file, path: `Download/${file.path}`, directory: Directory.ExternalStorage })
      return `Saved in your phone's Downloads folder as ${file.path}.`
    } catch {
      // Some phones do not allow this. Let the owner choose a place instead.
    }
  }
  const { uri } = await Filesystem.writeFile({ ...file, directory: Directory.Cache })
  await Share.share({ files: [uri] })
  return ''
}
