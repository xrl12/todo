// 对 Electron 预加载脚本暴露的 todoApi 做一层封装，方便在 Vue 代码中调用
import type { Todo } from '../types/todo'

// 封装获取 todo 列表的方法
export async function fetchTodos(): Promise<Todo[]> {
  if (typeof window === 'undefined' || !window.todoApi) {
    return []
  }
  const data = await window.todoApi.list()
  if (!Array.isArray(data)) {
    return []
  }
  return data as Todo[]
}

// 封装保存 todo 列表的方法
export async function saveTodos(todos: Todo[]): Promise<void> {
  if (typeof window === 'undefined' || !window.todoApi) {
    return
  }
  await window.todoApi.saveAll(todos)
}

