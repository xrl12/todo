/**
 * 使用 hotkeys-js 统一配置全局快捷键（仅在 Electron 环境下生效）
 */
import { onMounted, onUnmounted } from 'vue'
import hotkeys from 'hotkeys-js'

// 禁用 hotkeys-js 在 input/textarea/select 内默认不触发的行为，便于在输入框里也能用（可选）
// hotkeys.filter = () => true

export function useHotkeys() {
  onMounted(() => {
    const w = window as Window & { windowControls?: { toggleDevTools: () => Promise<unknown> } }
    if (!w.windowControls) return

    // Ctrl+Shift+I：打开/关闭开发者工具
    hotkeys('ctrl+shift+i', (e) => {
      e.preventDefault()
      w.windowControls?.toggleDevTools?.()
    })
  })

  onUnmounted(() => {
    hotkeys.unbind('ctrl+shift+i')
  })
}
