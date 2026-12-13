// XionAI for PC (Electron). Serves ../www through a private xionai:// scheme so the site
// runs exactly like the web version (audio, fonts, fetch) without a local server.
const { app, BrowserWindow, protocol, net, session, shell, Menu } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');

const WWW = path.join(__dirname, '..', 'www');
// The Worker host (same one as API_URL in www/index.html). Used only to relax CORS for this app.
const API_HOST = process.env.XIONAI_API_HOST || 'xionai-chat.xionx.workers.dev';

protocol.registerSchemesAsPrivileged([
  { scheme: 'xionai', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, corsEnabled: true } },
]);

if (!app.requestSingleInstanceLock()) app.quit();

let win = null;

function createWindow() {
  win = new BrowserWindow({
    width: 1100, height: 780, minWidth: 380, minHeight: 560,
    backgroundColor: '#070403', show: false, autoHideMenuBar: true, title: 'XionAI',
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true,
      autoplayPolicy: 'no-user-gesture-required',
      additionalArguments: ['--xionai-version=' + app.getVersion()],
    },
  });
  win.once('ready-to-show', () => win.show());
  win.loadURL('xionai://app/index.html');

  // links open in the real browser, never inside the app window
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('xionai://app/')) e.preventDefault(); });
  win.on('closed', () => { win = null; });
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);

  protocol.handle('xionai', (request) => {
    const u = new URL(request.url);
    let rel = decodeURIComponent(u.pathname);
    if (rel === '/' || rel === '') rel = '/index.html';
    const file = path.normalize(path.join(WWW, rel));
    if (file !== WWW && !file.startsWith(WWW + path.sep)) return new Response('Forbidden', { status: 403 });
    return net.fetch(pathToFileURL(file).toString());
  });

  // the Worker only whitelists web origins, so for this app answer with open CORS headers
  session.defaultSession.webRequest.onHeadersReceived({ urls: ['https://' + API_HOST + '/*'] }, (d, cb) => {
    const h = {};
    for (const k of Object.keys(d.responseHeaders || {})) if (!k.toLowerCase().startsWith('access-control-')) h[k] = d.responseHeaders[k];
    h['access-control-allow-origin'] = ['*'];
    h['access-control-allow-methods'] = ['GET, POST, OPTIONS'];
    h['access-control-allow-headers'] = ['content-type, authorization'];
    cb({ responseHeaders: h });
  });

  createWindow();
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
});

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
