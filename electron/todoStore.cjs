// 负责在主进程中读写本地 JSON 文件形式的 todo 数据（JS 版本）
const fs = require('node:fs/promises')
const path = require('node:path')
const { app } = require('electron')

// 计算 todo 数据目录：使用 Electron 的“用户主目录”，保证打包/快捷方式下路径一致（即 HOME/.todo）
function getTodoDir() {
  const home = app.getPath('home')
  return path.join(home, '.todo')
}

function getTodoFilePath() {
  return path.join(getTodoDir(), 'todos.json')
}

// 从本地 JSON 文件读取 todo 列表，如果文件不存在则返回空数组
async function readTodosFromFile() {
  try {
    const filePath = getTodoFilePath()
    const content = await fs.readFile(filePath, 'utf-8')
    const data = JSON.parse(content)
    if (Array.isArray(data)) {
      return data
    }
    return []
  } catch {
    return []
  }
}

// 将 todo 列表写入本地 JSON 文件
async function writeTodosToFile(todos) {
  const list = todos ?? []
  const filePath = getTodoFilePath()
  const dir = path.dirname(filePath)

  try {
    await fs.mkdir(dir, { recursive: true })
  } catch (e) {
    console.error('mkdir .todo failed', e)
    throw e
  }

  const json = JSON.stringify(list, null, 2)
  await fs.writeFile(filePath, json, 'utf-8')
}

module.exports = {
  readTodosFromFile,
  writeTodosToFile,
  getTodoFilePath,
}

