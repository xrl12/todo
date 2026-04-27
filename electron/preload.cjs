// 预加载脚本（JS 版本）：在安全的前提下，将主进程提供的 todo API 暴露给渲染进程
const { contextBridge, ipcRenderer } = require('electron')

// 主进程通过 webContents.send 通知渲染层，在此转发为自定义事件
ipcRenderer.on('app:pin-changed', () => {
  window.dispatchEvent(new CustomEvent('app:pin-changed'))
})
ipcRenderer.on('app:add-todo', () => {
  window.dispatchEvent(new CustomEvent('app:add-todo'))
})

// 向 window 对象暴露一个 todoApi，供前端 Vue 应用调用
contextBridge.exposeInMainWorld('todoApi', {
  // 获取全部 todo 列表
  list: async () => {
    return ipcRenderer.invoke('todo:list')
  },
  // 将 todo 列表整体保存到本地
  saveAll: async (todos) => {
    return ipcRenderer.invoke('todo:saveAll', todos)
  },
  // 获取当前数据文件的保存路径
  getDataPath: () => ipcRenderer.invoke('todo:getDataPath'),
  // 获取配置（含 shortcuts.devTools 等），无则用默认并写入
  getConfig: () => ipcRenderer.invoke('todo:getConfig'),
})

// 暴露窗口控制相关的 API，例如置顶开关
contextBridge.exposeInMainWorld('windowControls', {
  // 切换窗口置顶状态，并返回最新状态
  toggleAlwaysOnTop: async () => {
    return ipcRenderer.invoke('window:toggleAlwaysOnTop')
  },
  // 获取当前窗口是否置顶
  getAlwaysOnTop: async () => {
    return ipcRenderer.invoke('window:getAlwaysOnTop')
  },
  // 关闭窗口：直接退出整个应用
  closeWindow: () => ipcRenderer.invoke('window:close'),
  // 切换开发者工具
  toggleDevTools: () => ipcRenderer.invoke('window:toggleDevTools'),
})

