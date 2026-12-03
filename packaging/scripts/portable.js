// Builds the portable package: a folder (and zip) that needs NO installer and NO Electron.
// Windows Smart App Control blocks unsigned .exe files, but it allows the signed Java runtime,
// so this version runs the backend with the bundled Java and opens the user's own browser.
// Run with: npm run portable   (it runs "bundle" first)
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')

const packaging = path.join(__dirname, '..')
const build = path.join(packaging, 'build')
const out = path.join(packaging, 'release', 'LeadsFinder')

fs.rmSync(out, { recursive: true, force: true })
fs.mkdirSync(out, { recursive: true })

// What the app needs at run time: Java runtime, backend, built UI.
fs.cpSync(path.join(build, 'jre'), path.join(out, 'jre'), { recursive: true })
fs.copyFileSync(path.join(build, 'backend.jar'), path.join(out, 'backend.jar'))
fs.cpSync(path.join(packaging, '..', 'frontend', 'dist'), path.join(out, 'frontend'), { recursive: true })
// App icon, used by the desktop shortcut.
fs.copyFileSync(path.join(packaging, 'assets', 'icon.ico'), path.join(out, 'LeadsFinder.ico'))

// Double-click launcher. "start" + javaw (no console window) lets this script end right away.
// LEADS_OPEN_BROWSER makes the backend open the browser; running it twice just re-opens the existing one.
const launcher = [
  '@echo off',
  'rem Starts LeadsFinder: a local server (bundled Java) and your web browser. Nothing is sent to the cloud.',
  'set "APP=%~dp0"',
  'set "LEADS_OPEN_BROWSER=true"',
  'set "LEADS_STATIC_DIR=%APP%frontend"',
  'set "LEADS_DB_PATH=%APPDATA%\\LeadsFinder\\leadsfinder.db"',
  'set "LOGGING_FILE_NAME=%APPDATA%\\LeadsFinder\\leadsfinder.log"',
  'start "" "%APP%jre\\bin\\javaw.exe" -Xmx512m --enable-native-access=ALL-UNNAMED -jar "%APP%backend.jar"',
  '',
].join('\r\n')
fs.writeFileSync(path.join(out, 'LeadsFinder.bat'), launcher)

// Optional helper that puts a shortcut on the desktop.
const shortcut = [
  '@echo off',
  'powershell -NoProfile -Command "$s=(New-Object -ComObject WScript.Shell).CreateShortcut([Environment]::GetFolderPath(\'Desktop\')+\'\\LeadsFinder.lnk\'); $s.TargetPath=\'%~dp0LeadsFinder.bat\'; $s.WorkingDirectory=\'%~dp0\'; $s.WindowStyle=7; $s.IconLocation=\'%~dp0LeadsFinder.ico\'; $s.Save()"',
  'echo Shortcut created on your desktop.',
  'pause',
  '',
].join('\r\n')
fs.writeFileSync(path.join(out, 'Create Desktop Shortcut.bat'), shortcut)

fs.writeFileSync(path.join(out, 'README.txt'), [
  'LeadsFinder',
  '',
  'Start: double-click LeadsFinder.bat. Your web browser opens with the app.',
  'Stop:  click "Quit LeadsFinder" in the app (bottom of the left menu).',
  'Tip:   double-click "Create Desktop Shortcut.bat" once to get a desktop icon.',
  '',
  'Your data stays on this computer: %APPDATA%\\LeadsFinder\\leadsfinder.db',
  'Log file (for problems):          %APPDATA%\\LeadsFinder\\leadsfinder.log',
  '',
].join('\r\n'))

// Zip it with PowerShell (built into Windows).
const zip = path.join(packaging, 'release', 'LeadsFinder-portable.zip')
fs.rmSync(zip, { force: true })
execFileSync('powershell', ['-NoProfile', '-Command', `Compress-Archive -Path '${out}' -DestinationPath '${zip}'`], { stdio: 'inherit' })
console.log('Created:', out, 'and', zip)
