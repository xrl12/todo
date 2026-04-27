// 使用 Pinia 管理前端 todo 列表状态，并通过 IPC 与主进程同步到本地文件
import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type { Todo } from '../types/todo'
import { fetchTodos, saveTodos } from '../services/ipcTodoService'

export const useTodoStore = defineStore('todo', () => {
  const todos = ref<Todo[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const activeTodos = computed(() => todos.value.filter((t) => !t.completed))
  const completedTodos = computed(() => todos.value.filter((t) => t.completed))

  const pinnedTodos = computed(() => activeTodos.value.filter((t) => t.pinned))
  const normalTodos = computed(() => activeTodos.value.filter((t) => !t.pinned))
  const totalCount = computed(() => todos.value.length)

  async function loadTodos() {
    loading.value = true
    error.value = null
    try {
      const data = await fetchTodos()
      todos.value = data.map((item) => ({
        ...item,
        pinned: item.pinned ?? false,
      }))
    } catch (e) {
      error.value = (e as Error).message ?? '加载待办失败'
    } finally {
      loading.value = false
    }
  }

  function createTodo(payload: { title: string; description?: string }): Todo {
    const now = new Date().toISOString()
    return {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      title: payload.title.trim(),
      description: payload.description?.trim() || undefined,
      completed: false,
      pinned: false,
      createdAt: now,
      updatedAt: now,
    }
  }

  function getPlainTodos(): Todo[] {
    return JSON.parse(JSON.stringify(todos.value))
  }

  async function addTodo(payload: { title: string; description?: string }) {
    const todo = createTodo(payload)
    todos.value.unshift(todo)
    await saveTodos(getPlainTodos())
  }

  async function updateTodo(id: string, payload: { title: string; description?: string }) {
    const target = todos.value.find((t) => t.id === id)
    if (!target) return
    target.title = payload.title.trim()
    target.description = payload.description?.trim() || undefined
    target.updatedAt = new Date().toISOString()
    await saveTodos(getPlainTodos())
  }

  async function toggleTodoCompleted(id: string) {
    const target = todos.value.find((t) => t.id === id)
    if (!target) return
    const now = new Date().toISOString()
    target.completed = !target.completed
    target.updatedAt = now
    target.completedAt = target.completed ? now : undefined
    await saveTodos(getPlainTodos())
  }

  async function toggleTodoPinned(id: string) {
    const target = todos.value.find((t) => t.id === id)
    if (!target) return
    target.pinned = !target.pinned
    target.updatedAt = new Date().toISOString()
    await saveTodos(getPlainTodos())
  }

  async function deleteTodo(id: string) {
    todos.value = todos.value.filter((t) => t.id !== id)
    await saveTodos(getPlainTodos())
  }

  async function clearCompleted() {
    todos.value = todos.value.filter((t) => !t.completed)
    await saveTodos(getPlainTodos())
  }

  return {
    todos,
    loading,
    error,
    activeTodos,
    completedTodos,
    pinnedTodos,
    normalTodos,
    totalCount,
    loadTodos,
    addTodo,
    updateTodo,
    toggleTodoCompleted,
    toggleTodoPinned,
    deleteTodo,
    clearCompleted,
  }
})

