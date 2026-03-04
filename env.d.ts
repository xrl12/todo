/// <reference types="vite/client" />

// Electron 预加载脚本暴露给渲染进程的 API
declare global {
  interface Window {
    todoApi?: {
      list: () => Promise<unknown[]>
      saveAll: (todos: unknown[]) => Promise<void>
      getDataPath: () => Promise<string>
      getConfig: () => Promise<{ shortcuts?: { devTools?: string; pinWindow?: string } }>
    }
    windowControls?: {
      toggleAlwaysOnTop: () => Promise<boolean>
      getAlwaysOnTop: () => Promise<boolean>
      closeWindow: () => Promise<unknown>
      toggleDevTools: () => Promise<unknown>
    }
  }
}

export {}
