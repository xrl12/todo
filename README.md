# Todo 桌面便签

基于 **Vue 3 + TypeScript + Electron** 的 Windows 桌面待办便签应用，无后端，数据保存在本机。

---

## 技术栈

| 类别     | 技术 |
|----------|------|
| 前端     | Vue 3、TypeScript、Pinia、Vue Router、Vite |
| 桌面     | Electron |
| 快捷键   | Electron globalShortcut（主进程注册） |
| 打包     | electron-builder |

---

## 功能

- **待办增删改查**：新增、编辑（双击条目）、勾选完成、删除（带确认）
- **按状态筛选**：全部 / 未完成 / 已完成
- **桌面便签样式**：无边框窗口、淡黄便签风格、可拖拽
- **置顶**：窗口可置顶
- **关闭**：关闭按钮隐藏到托盘，托盘可再次打开或退出
- **透明度**：右键菜单调节窗口透明度
- **数据路径**：右键可复制数据保存路径
- **快捷键**：开发者工具、置顶、新增待办（主进程注册，可在 `.todo/config.json` 中修改）

---

## 环境要求

- **Node.js**：`^20.19.0` 或 `>=22.12.0`
- **系统**：Windows（主要），macOS/Linux 亦可运行

---

## 安装与运行

```bash
# 安装依赖
npm install

# 仅启动前端（浏览器）
npm run dev

# 启动 Electron 桌面应用（开发）
npm run dev:electron
```

---

## 打包

```bash
# 仅打包前端资源
npm run build:app

# 打包 Windows 安装包（exe）
npm run build:win
```

打包完成后，安装包在 `dist/` 目录下（如 `TodoNote Setup x.x.x.exe`）。

> 若出现“无法创建符号链接”等错误，可：以**管理员身份**运行终端再执行 `npm run build:win`，或在系统设置中开启 **开发人员模式**。

---

## 数据存储

- **路径**：`用户主目录/.todo/todos.json`
- **Windows**：`C:\Users\<用户名>\.todo\todos.json`
- **查看路径**：应用内右键 →「复制数据保存路径」，会复制该路径到剪贴板并弹窗显示。

---

## 脚本说明

| 命令           | 说明 |
|----------------|------|
| `npm run dev`  | 仅启动 Vite 前端（浏览器访问） |
| `npm run dev:electron` | 同时启动 Vite + Electron（桌面开发） |
| `npm run electron`    | 仅启动 Electron（需先有 `dist` 或配合 dev 使用） |
| `npm run build`       | 类型检查 + 前端构建 |
| `npm run build:app`   | 仅前端构建到 `dist/` |
| `npm run build:win`   | 前端构建 + Windows 安装包 |
| `npm run preview`     | 预览构建后的前端（本地服务） |
| `npm run type-check`  | 仅执行 TypeScript 类型检查 |
| `npm run format`      | Prettier 格式化 `src/` |

---

## 项目结构（简要）

```
todo/
├── electron/           # Electron 主进程
│   ├── main.cjs       # 入口、窗口、托盘、IPC
│   ├── preload.cjs    # 预加载，暴露 todoApi / windowControls
│   └── todoStore.cjs  # 读写 .todo/todos.json
├── src/
│   ├── components/    # Vue 组件（TodoList、TodoItem、TodoEditor）
│   ├── composables/   # useHotkeys 等
│   ├── router/        # Vue Router
│   ├── services/      # ipcTodoService
│   ├── stores/        # Pinia todoStore
│   ├── types/         # Todo 类型
│   ├── App.vue
│   └── main.ts
├── package.json
├── vite.config.ts
└── README.md
```

---

## 快捷键

由 Electron 主进程 `globalShortcut` 注册，默认如下（可在 `用户主目录/.todo/config.json` 的 `shortcuts` 中修改）：

| 快捷键 | 功能 |
|--------|------|
| **Ctrl+Shift+I** | 打开 / 关闭开发者工具 |
| **Ctrl+D** | 切换窗口置顶 / 取消置顶 |
| **Ctrl+Shift+D** | 打开「新增待办」弹窗 |

配置示例（`.todo/config.json`）：

```json
{
  "shortcuts": {
    "devTools": "ctrl+shift+i",
    "pinWindow": "ctrl+d",
    "addTodo": "ctrl+shift+d"
  }
}
```

修改后需重启应用生效。若与其他软件冲突，可改为其他组合（如 `ctrl+shift+n`）。

---

