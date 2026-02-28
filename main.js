const { app, BrowserWindow, ipcMain } = require('electron');
const fs = require('fs');
const path = require('path');

if (!app.isPackaged) {
  try {
    require('electron-reloader')(module, {
      watchRenderer: true,
      debug: false,
    });
  } catch (error) {
    console.warn('[electron-reloader] disabled:', error.message);
  }
}

const DEV_SERVER_URL = 'http://localhost:5190';
const DIST_INDEX_PATH = path.join(__dirname, 'dist', 'renderer', 'index.html');

async function loadRenderer(win) {
  if (!app.isPackaged) {
    try {
      await win.loadURL(DEV_SERVER_URL);
      return;
    } catch (_error) {
      // Dev server is optional in local runs; fall back to built renderer.
    }
  }

  if (fs.existsSync(DIST_INDEX_PATH)) {
    await win.loadFile(DIST_INDEX_PATH);
    return;
  }

  const fallbackHtml = [
    '<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8" /><title>Renderer Not Found</title></head>',
    '<body style="font-family:Segoe UI,Microsoft YaHei,sans-serif;padding:24px">',
    '<h2>Vue renderer is not available</h2>',
    '<p>Run <code>npm run dev</code> for development mode.</p>',
    '<p>Run <code>npm run build</code> before production mode.</p>',
    '</body></html>',
  ].join('');
  await win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(fallbackHtml)}`);
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  void loadRenderer(win);
}

ipcMain.handle('api:request', async (_event, requestOptions = {}) => {
  const { url, method = 'GET', headers = {}, body, timeoutMs = 10000 } = requestOptions;

  if (!url || typeof url !== 'string') {
    return { ok: false, status: 0, error: 'Missing request url' };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const serializedBody =
      body === undefined || body === null
        ? undefined
        : typeof body === 'string'
          ? body
          : JSON.stringify(body);

    const response = await fetch(url, {
      method,
      headers,
      body: serializedBody,
      signal: controller.signal,
    });

    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json')
      ? await response.json()
      : await response.text();

    return {
      ok: response.ok,
      status: response.status,
      data,
    };
  } catch (error) {
    const isTimeout = error && error.name === 'AbortError';
    return {
      ok: false,
      status: 0,
      error: isTimeout ? 'Request timeout' : String(error.message || error),
    };
  } finally {
    clearTimeout(timeoutId);
  }
});

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
