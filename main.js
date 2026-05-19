const { app, BrowserWindow, session, shell, Menu, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');

const HOME_URL = 'https://chatgpt.com/';
const ICON_PATH = path.join(__dirname, 'build', 'icon.png');
const APP_ICON = fs.existsSync(ICON_PATH) ? nativeImage.createFromPath(ICON_PATH) : undefined;
// 伪装为最新桌面 Chrome，避免 Google OAuth 拒绝 "embedded browser"
const DESKTOP_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

// 单例
if (!app.requestSingleInstanceLock()) {
  app.quit();
  process.exit(0);
}

function createWindow(url = HOME_URL) {
  const ses = session.fromPartition('persist:chatgpt', { cache: true });
  ses.setUserAgent(DESKTOP_UA);

  const win = new BrowserWindow({
    width: 1280,
    height: 860,
    title: 'ChatGPT',
    icon: APP_ICON,
    autoHideMenuBar: true,
    backgroundColor: '#202123',
    webPreferences: {
      partition: 'persist:chatgpt',
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: true,
    },
  });

  win.webContents.setUserAgent(DESKTOP_UA);

  // 新窗口处理：登录类弹窗保留在 app 内（共享 session），其它外链交给系统浏览器
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isAuthUrl(url)) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          width: 520,
          height: 720,
          autoHideMenuBar: true,
          webPreferences: {
            partition: 'persist:chatgpt',
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
          },
        },
      };
    }
    shell.openExternal(url);
    return { action: 'deny' };
  });

  // 防止应用内导航到无关站点
  win.webContents.on('will-navigate', (e, target) => {
    if (!isAllowedNavigation(target)) {
      e.preventDefault();
      shell.openExternal(target);
    }
  });

  win.loadURL(url);
  return win;
}

function isAuthUrl(u) {
  try {
    const { hostname } = new URL(u);
    return (
      hostname.endsWith('openai.com') ||
      hostname.endsWith('chatgpt.com') ||
      hostname.endsWith('auth0.com') ||
      hostname.endsWith('accounts.google.com') ||
      hostname.endsWith('appleid.apple.com') ||
      hostname.endsWith('login.microsoftonline.com') ||
      hostname.endsWith('login.live.com')
    );
  } catch {
    return false;
  }
}

function isAllowedNavigation(u) {
  try {
    const { hostname } = new URL(u);
    return (
      hostname.endsWith('openai.com') ||
      hostname.endsWith('chatgpt.com') ||
      hostname.endsWith('auth0.com') ||
      hostname.endsWith('accounts.google.com') ||
      hostname.endsWith('appleid.apple.com') ||
      hostname.endsWith('login.microsoftonline.com') ||
      hostname.endsWith('login.live.com') ||
      hostname.endsWith('cloudflare.com')
    );
  } catch {
    return false;
  }
}

app.on('second-instance', () => {
  const win = BrowserWindow.getAllWindows()[0];
  if (win) {
    if (win.isMinimized()) win.restore();
    win.focus();
  }
});

app.whenReady().then(() => {
  // 全局 UA 兜底
  session.defaultSession.setUserAgent(DESKTOP_UA);

  const tmpl = [
    {
      label: '应用',
      submenu: [
        { label: '主页', click: () => BrowserWindow.getFocusedWindow()?.loadURL(HOME_URL) },
        { label: '刷新', role: 'reload' },
        { label: '强制刷新', role: 'forceReload' },
        { type: 'separator' },
        {
          label: '清除登录数据',
          click: async () => {
            const ses = session.fromPartition('persist:chatgpt');
            await ses.clearStorageData();
            BrowserWindow.getFocusedWindow()?.loadURL(HOME_URL);
          },
        },
        { type: 'separator' },
        { label: '退出', role: 'quit' },
      ],
    },
    { label: '编辑', submenu: [
      { role: 'undo' }, { role: 'redo' }, { type: 'separator' },
      { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' },
    ]},
    { label: '视图', submenu: [
      { role: 'zoomIn' }, { role: 'zoomOut' }, { role: 'resetZoom' },
      { type: 'separator' }, { role: 'togglefullscreen' },
      { type: 'separator' }, { role: 'toggleDevTools' },
    ]},
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(tmpl));

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
