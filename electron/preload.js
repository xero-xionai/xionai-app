const { contextBridge } = require('electron');
const arg = process.argv.find((a) => a.startsWith('--xionai-version=')) || '';
contextBridge.exposeInMainWorld('xionaiDesktop', {
  platform: process.platform,
  version: arg.split('=')[1] || '',
});
