// 使用 Pinia 管理前端 todo 列表状态，并通过 IPC 与主进程同步到本地文件
import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type { Todo } from '../types/todo'
import { fetchTodos, saveTodos } from '../services/ipcTodoService'

export const useTodoStore = defineStore('todo', () => {
  // 当前所有 todo 列表
  const todos = ref<Todo[]>([])
  // 是否正在加载数据
  const loading = ref(false)
  // 最近一次错误信息
  const error = ref<string | null>(null)

  // 未完成的 todo 列表
  const activeTodos = computed(() => todos.value.filter((t) => !t.completed))
  // 已完成的 todo 列表
  const completedTodos = computed(() => todos.value.filter((t) => t.completed))

  // 从主进程加载 todo 列表
  async function loadTodos() {
    loading.value = true
    error.value = null
    try {
      const data = await fetchTodos()
      todos.value = data
    } catch (e) {
      error.value = (e as Error).message ?? '加载待办失败'
    } finally {
      loading.value = false
    }
  }

  // 内部方法：生成新的 Todo 对象
  function createTodo(payload: { title: string; description?: string }): Todo {
    const now = new Date().toISOString()
    return {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      title: payload.title.trim(),
      description: payload.description?.trim() || undefined,
      completed: false,
      createdAt: now,
      updatedAt: now,
    }
  }

  // 把当前列表转成普通数组再交给主进程保存，避免响应式对象序列化异常
  function getPlainTodos(): Todo[] {
    return JSON.parse(JSON.stringify(todos.value))
  }

  // 新增一条 todo
  async function addTodo(payload: { title: string; description?: string }) {
    const todo = createTodo(payload)
    todos.value.unshift(todo)
    await saveTodos(getPlainTodos())
  }

  // 更新一条 todo 的内容
  async function updateTodo(id: string, payload: { title: string; description?: string }) {
    const target = todos.value.find((t) => t.id === id)
    if (!target) return
    target.title = payload.title.trim()
    target.description = payload.description?.trim() || undefined
    target.updatedAt = new Date().toISOString()
    await saveTodos(getPlainTodos())
  }

  // 切换完成状态
  async function toggleTodoCompleted(id: string) {
    const target = todos.value.find((t) => t.id === id)
    if (!target) return
    const now = new Date().toISOString()
    target.completed = !target.completed
    target.updatedAt = now
    target.completedAt = target.completed ? now : undefined
    await saveTodos(getPlainTodos())
  }

  // 删除一条 todo
  async function deleteTodo(id: string) {
    todos.value = todos.value.filter((t) => t.id !== id)
    await saveTodos(getPlainTodos())
  }

  return {
    todos,
    loading,
    error,
    activeTodos,
    completedTodos,
    loadTodos,
    addTodo,
    updateTodo,
    toggleTodoCompleted,
    deleteTodo,
  }
})

