// 读写 .todo/config.json 配置（快捷键等），不存在则使用默认并写入
const fs = require('node:fs/promises')
const path = require('node:path')
const { app } = require('electron')

const DEFAULT_CONFIG = {
  shortcuts: {
    devTools: 'ctrl+shift+i',
    pinWindow: 'ctrl+d',
    addTodo: 'ctrl+shift+d',
  },
}

function getTodoDir() {
  const home = app.getPath('home')
  return path.join(home, '.todo')
}

function getConfigPath() {
  return path.join(getTodoDir(), 'config.json')
}

/**
 * 读取配置，若文件不存在或格式错误则返回默认配置并写入默认文件
 */
async function getConfig() {
  const filePath = getConfigPath()
  try {
    const content = await fs.readFile(filePath, 'utf-8')
    const data = JSON.parse(content)
    // 与默认配置合并，保证缺少的键用默认值
    return {
      shortcuts: {
        ...DEFAULT_CONFIG.shortcuts,
        ...(data.shortcuts && typeof data.shortcuts === 'object' ? data.shortcuts : {}),
      },
    }
  } catch {
    const config = { ...DEFAULT_CONFIG }
    await writeConfig(config)
    return config
  }
}

/**
 * 写入配置到 .todo/config.json
 */
async function writeConfig(config) {
  const filePath = getConfigPath()
  const dir = path.dirname(filePath)
  try {
    await fs.mkdir(dir, { recursive: true })
  } catch (e) {
    console.error('mkdir .todo failed', e)
    throw e
  }
  const json = JSON.stringify(config, null, 2)
  await fs.writeFile(filePath, json, 'utf-8')
}

module.exports = {
  getConfig,
  writeConfig,
  DEFAULT_CONFIG,
}
