// Runs in an isolated context BEFORE the web page. It is the only bridge between Electron and the UI.
const { contextBridge } = require('electron')

// main.js passes the backend URL and token as a command-line argument: --leads-api=<json>
const arg = process.argv.find((a) => a.startsWith('--leads-api='))
const config = arg ? JSON.parse(arg.slice('--leads-api='.length)) : null

// SECURITY: expose ONLY these two read-only values, never ipcRenderer or Node APIs.
if (config) {
  contextBridge.exposeInMainWorld('leadsApi', { baseUrl: config.baseUrl, token: config.token })
}
