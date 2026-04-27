// Electron 主进程入口（JS 版本）：负责创建窗口、托盘，并处理应用生命周期和 IPC
const { app, BrowserWindow, Tray, Menu, ipcMain, nativeImage, clipboard, dialog, globalShortcut } = require('electron')
const path = require('node:path')
const fs = require('node:fs')

// 引入本地 todo 数据存储模块（JS 版本）
const { readTodosFromFile, writeTodosToFile, getTodoFilePath } = require('./todoStore.cjs')
const { getConfig } = require('./configStore.cjs')

// 将 config 中的快捷键字符串（如 ctrl+shift+i）转为 Electron accelerator（如 CommandOrControl+Shift+I）
function toAccelerator(shortcut) {
  if (!shortcut || typeof shortcut !== 'string') return ''
  const parts = shortcut.trim().toLowerCase().split('+').filter(Boolean)
  if (parts.length === 0) return ''
  const modMap = { ctrl: 'CommandOrControl', control: 'CommandOrControl', shift: 'Shift', alt: 'Alt', meta: 'Meta' }
  const keys = parts.map((p) => (modMap[p] || p.toUpperCase()))
  const key = keys.pop()
  if (keys.includes(key)) return '' // 最后一个必须是字母/数字键
  return [...keys, key].join('+')
}

// 根据 config 注册全局快捷键（主进程）
async function registerShortcuts() {
  const config = await getConfig()
  const shortcuts = config.shortcuts || {}
  const devToolsAccel = toAccelerator(shortcuts.devTools || 'ctrl+shift+i')
  const pinAccel = toAccelerator(shortcuts.pinWindow || 'ctrl+d')
  const addTodoAccel = toAccelerator(shortcuts.addTodo || 'ctrl+shift+d')

  if (devToolsAccel) {
    globalShortcut.register(devToolsAccel, () => {
      if (!mainWindow || mainWindow.isDestroyed()) return
      if (mainWindow.webContents.isDevToolsOpened()) {
        mainWindow.webContents.closeDevTools()
      } else {
        mainWindow.webContents.openDevTools({ mode: 'detach', activate: true })
      }
    })
  }
  if (pinAccel) {
    globalShortcut.register(pinAccel, () => {
      if (!mainWindow || mainWindow.isDestroyed()) return
      const next = !mainWindow.isAlwaysOnTop()
      mainWindow.setAlwaysOnTop(next)
      mainWindow.webContents.send('app:pin-changed')
    })
  }
  if (addTodoAccel) {
    globalShortcut.register(addTodoAccel, () => {
      if (!mainWindow || mainWindow.isDestroyed()) return
      mainWindow.webContents.send('app:add-todo')
    })
  }
}

// 全局窗口和托盘引用，避免被 GC 回收
let mainWindow = null
let tray = null

// 创建主窗口的函数
function createMainWindow() {
  // 创建浏览器窗口
  mainWindow = new BrowserWindow({
    width: 320,
    height: 380,
    minWidth: 320,
    maxWidth: 320,
    minHeight: 320,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  // 加载前端页面：开发模式下使用 Vite 本地服务，生产模式加载打包后的 dist（启动时不自动打开控制台）
  if (!app.isPackaged) {
    mainWindow.loadURL('http://localhost:5173').catch(console.error)
  } else {
    // 打包后：dist 在 app.asar 内，getAppPath() 为 resources 目录（其下有 app.asar）
    const appPath = app.getAppPath()
    const indexPath = path.join(appPath, 'app.asar', 'dist', 'index.html')
    mainWindow
      .loadFile(indexPath)
      .catch((err) => {
        console.error('loadFile failed:', err.message, 'path:', indexPath)
        // 若无 asar（如 portable），尝试 resources/dist
        const fallback = path.join(appPath, 'dist', 'index.html')
        mainWindow.loadFile(fallback).catch((e) => console.error('fallback loadFile failed:', e.message))
      })
  }

  // 只有准备好后再展示窗口，避免白屏闪烁
  mainWindow.on('ready-to-show', () => {
    if (!mainWindow) return
    mainWindow.show()
  })
}

// 创建系统托盘图标和菜单
function createTray() {
  if (tray) return

  const iconPath = path.join(__dirname, 'icon.png')
  const trayIcon = fs.existsSync(iconPath)
    ? nativeImage.createFromPath(iconPath)
    : nativeImage.createEmpty()

  tray = new Tray(trayIcon)
  tray.setToolTip('Todo 桌面应用')

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示窗口',
      click: () => {
        if (!mainWindow) {
          createMainWindow()
        } else {
          mainWindow.show()
          mainWindow.focus()
        }
      },
    },
    {
      label: '退出',
      click: () => {
        app.quit()
      },
    },
  ])

  tray.setContextMenu(contextMenu)

  tray.on('double-click', () => {
    if (!mainWindow) {
      createMainWindow()
    } else {
      mainWindow.show()
      mainWindow.focus()
    }
  })
}

// 注册 todo 相关的 IPC 处理方法
function setupIpcHandlers() {
  // 获取所有 todo 列表
  ipcMain.handle('todo:list', async () => {
    return readTodosFromFile()
  })

  // 保存 todo 列表到本地文件
  ipcMain.handle('todo:saveAll', async (_event, todos) => {
    try {
      const list = Array.isArray(todos) ? todos : []
      await writeTodosToFile(list)
    } catch (err) {
      console.error('todo:saveAll failed', err)
      throw err
    }
  })

  // 返回当前数据文件的保存路径（供前端显示或复制）
  ipcMain.handle('todo:getDataPath', () => getTodoFilePath())

  // 返回 .todo/config.json 配置（含快捷键），无则返回默认并写入
  ipcMain.handle('todo:getConfig', async () => getConfig())

  // 切换窗口置顶状态
  ipcMain.handle('window:toggleAlwaysOnTop', async () => {
    if (!mainWindow) return false
    const current = mainWindow.isAlwaysOnTop()
    const next = !current
    mainWindow.setAlwaysOnTop(next)
    return next
  })

  // 获取当前窗口是否置顶
  ipcMain.handle('window:getAlwaysOnTop', async () => {
    if (!mainWindow) return false
    return mainWindow.isAlwaysOnTop()
  })

  // 关闭窗口：直接退出整个应用
  ipcMain.handle('window:close', () => {
    app.quit()
  })

  // 切换开发者工具（主进程快捷键或渲染层按钮可触发）
  ipcMain.handle('window:toggleDevTools', () => {
    if (!mainWindow || mainWindow.isDestroyed()) return
    if (mainWindow.webContents.isDevToolsOpened()) {
      mainWindow.webContents.closeDevTools()
    } else {
      mainWindow.webContents.openDevTools({ mode: 'detach', activate: true })
    }
  })

  // 右键菜单：调整主窗口透明度 + 输出保存路径
  if (mainWindow) {
    mainWindow.webContents.on('context-menu', () => {
      const dataPath = getTodoFilePath()
      const template = [
        { label: '不透明', type: 'radio', checked: mainWindow.getOpacity() === 1, click: () => mainWindow.setOpacity(1) },
        { label: '80% 透明', type: 'radio', checked: mainWindow.getOpacity() === 0.8, click: () => mainWindow.setOpacity(0.8) },
        { label: '60% 透明', type: 'radio', checked: mainWindow.getOpacity() === 0.6, click: () => mainWindow.setOpacity(0.6) },
        { label: '40% 透明', type: 'radio', checked: mainWindow.getOpacity() === 0.4, click: () => mainWindow.setOpacity(0.4) },
        { type: 'separator' },
        {
          label: '复制数据保存路径',
          click: () => {
            clipboard.writeText(dataPath)
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: '数据保存路径',
              message: '路径已复制到剪贴板',
              detail: dataPath,
            })
          },
        },
      ]
      const menu = Menu.buildFromTemplate(template)
      menu.popup({ window: mainWindow })
    })
  }
}

// 单实例锁：保证同一时刻只允许一个 app 实例运行
// 第二个实例启动时，触发主实例的 second-instance 事件并立即退出新进程
const gotSingleInstanceLock = app.requestSingleInstanceLock()
if (!gotSingleInstanceLock) {
  app.quit()
} else {
  // 主实例：监听二次启动，把已存在的窗口恢复并聚焦
  app.on('second-instance', () => {
    if (!mainWindow || mainWindow.isDestroyed()) return
    if (mainWindow.isMinimized()) mainWindow.restore()
    if (!mainWindow.isVisible()) mainWindow.show()
    mainWindow.focus()
  })

  // 当 Electron 初始化完成后创建窗口与托盘
  app.whenReady().then(async () => {
    // 移除默认菜单栏，只保留便签窗口
    Menu.setApplicationMenu(null)
    createMainWindow()
    // createTray()
    setupIpcHandlers()
    await registerShortcuts()

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createMainWindow()
      } else if (mainWindow) {
        mainWindow.show()
        mainWindow.focus()
      }
    })
  })

  // 所有窗口关闭时，只在非 macOS 平台退出应用
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit()
    }
  })

  app.on('will-quit', () => {
    globalShortcut.unregisterAll()
  })
}

