import { app, BrowserWindow, session } from 'electron';
import { join } from 'node:path';
import started from 'electron-squirrel-startup';

declare const MAIN_WINDOW_VITE_DEV_SERVER_URL: string | undefined;
declare const MAIN_WINDOW_VITE_NAME: string;

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
    app.quit();
}

const createWindow = (): void => {
    // Create the browser window.
    const mainWindow = new BrowserWindow({
        height: 900,
        width: 1600,
        webPreferences: {
            preload: join(__dirname, 'preload.cjs'),
        },
    });

    if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
        mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
    } else {
        mainWindow.loadFile(
            join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
        );
    }

    // Open the DevTools.
    mainWindow.webContents.openDevTools();
};

const developmentSources = MAIN_WINDOW_VITE_DEV_SERVER_URL
    ? ' http://localhost:*'
    : '';
const developmentConnections = MAIN_WINDOW_VITE_DEV_SERVER_URL
    ? ' http://localhost:* ws://localhost:*'
    : '';
const contentSecurityPolicy = [
    "default-src 'self'",
    `script-src 'self'${developmentSources}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self' data:",
    `connect-src 'self' https://*.supabase.co wss://*.supabase.co${developmentConnections}`,
].join('; ');

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
    session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
        const responseHeaders = { ...details.responseHeaders };

        if (details.resourceType === 'mainFrame') {
            const cspHeader = Object.keys(responseHeaders).find(
                (header) => header.toLowerCase() === 'content-security-policy',
            );
            const headerName = cspHeader ?? 'Content-Security-Policy';
            responseHeaders[headerName] = [
                ...(cspHeader ? responseHeaders[cspHeader] : []),
                contentSecurityPolicy,
            ];
        }

        callback({
            responseHeaders,
        });
    });

    createWindow();

    // On OS X it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and import them here.
