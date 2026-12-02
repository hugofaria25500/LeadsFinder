// Electron main process: starts the Spring Boot backend, then opens the window.
const { app, BrowserWindow, dialog, net, protocol, shell } = require('electron')
const { spawn } = require('node:child_process')
const crypto = require('node:crypto')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { getFreePort, resolveInside, waitForBackend } = require('./lib')

const isDev = process.argv.includes('--dev') // dev = UI served by the Vite dev server
const DEV_URL = 'http://localhost:5173'
const APP_ORIGIN = 'app://leadsfinder' // origin used for the built UI (see protocol below)
// Installed app: files live in the "resources" folder next to the exe (see "extraResources" in package.json).
// Development: files come straight from the repository folders.
const FRONTEND_DIST = app.isPackaged
  ? path.join(process.resourcesPath, 'frontend')
  : path.join(__dirname, '..', '..', 'frontend', 'dist')

let backend = null // the child process running the Java backend

// Must run before the app is ready: gives app:// the same powers as https (fetch, CORS, storage).
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } },
])

/** Starts the backend on a random free port with a fresh secret token. */
async function startBackend() {
  const port = await getFreePort()
  const token = crypto.randomBytes(32).toString('hex') // new secret on every launch
  const jar = app.isPackaged
    ? path.join(process.resourcesPath, 'backend', 'backend.jar')
    : path.join(__dirname, '..', '..', 'backend', 'target', 'backend-0.0.1-SNAPSHOT.jar')
  // Installed app: use the Java runtime bundled with it, so the user needs no Java installed.
  const java = app.isPackaged
    ? path.join(process.resourcesPath, 'jre', 'bin', 'java.exe')
    : process.env.JAVA_HOME ? path.join(process.env.JAVA_HOME, 'bin', 'java') : 'java'

  backend = spawn(java, ['-Xmx512m', '--enable-native-access=ALL-UNNAMED', '-jar', jar], {
    windowsHide: true, // no console window next to the app
    env: {
      ...process.env,
      LEADS_PORT: String(port),
      LEADS_API_TOKEN: token,
      // The database lives in the per-user app data folder, outside the project.
      LEADS_DB_PATH: path.join(app.getPath('userData'), 'leadsfinder.db'),
      // Only our own UI origin may call the API from the browser side.
      LEADS_ALLOWED_ORIGINS: isDev ? DEV_URL : APP_ORIGIN,
    },
    stdio: 'inherit',
  })
  backend.on('exit', (code) => {
    // If the backend dies while the app is open, the UI is useless: tell the user and quit.
    if (backend) {
      dialog.showErrorBox('LeadsFinder', `The backend stopped unexpectedly (code ${code}).`)
      app.quit()
    }
  })

  const baseUrl = `http://127.0.0.1:${port}`
  await waitForBackend(baseUrl, token)
  return { baseUrl, token }
}

/** Serves the built frontend from disk under app://leadsfinder/. */
function registerAppProtocol() {
  protocol.handle('app', (request) => {
    const file = resolveInside(FRONTEND_DIST, new URL(request.url).pathname)
    if (!file) return new Response('Forbidden', { status: 403 })
    return net.fetch(pathToFileURL(file).toString())
  })
}

function createWindow(api) {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, // page code cannot touch preload/Electron internals
      nodeIntegration: false, // page code has no Node.js access
      sandbox: true,
      additionalArguments: [`--leads-api=${JSON.stringify(api)}`], // read by preload.js
    },
  })

  // SECURITY: the window may only show our own UI. Everything else opens in the system browser.
  const allowedOrigin = isDev ? DEV_URL : APP_ORIGIN
  win.webContents.on('will-navigate', (event, url) => {
    if (new URL(url).origin !== allowedOrigin) event.preventDefault()
  })
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url) // only https links, never file:// etc.
    return { action: 'deny' } // never create extra Electron windows
  })

  win.loadURL(isDev ? DEV_URL : `${APP_ORIGIN}/index.html`)
}

// Only one instance at a time (two backends would fight over the database file).
if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.whenReady().then(async () => {
    try {
      registerAppProtocol()
      createWindow(await startBackend())
    } catch (err) {
      dialog.showErrorBox('LeadsFinder', `Could not start: ${err.message}`)
      app.quit()
    }
  })
}

// Stop the Java process when the app closes so it does not stay running in the background.
app.on('before-quit', () => {
  const child = backend
  backend = null // marks an intentional stop (see the exit handler above)
  child?.kill()
})
app.on('window-all-closed', () => app.quit())
