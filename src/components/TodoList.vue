<!-- 整体 Todo 列表容器组件：主窗口也改成桌面便签风格的 UI -->
<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useTodoStore } from '../stores/todoStore'
import TodoItem from './TodoItem.vue'
import TodoEditor from './TodoEditor.vue'
import type { Todo } from '../types/todo'

const store = useTodoStore()

const editorVisible = ref(false)
const editorMode = ref<'create' | 'edit'>('create')
const editingTodo = ref<Todo | null>(null)
// 当前窗口是否置顶
const isOnTop = ref(false)
// 筛选：全部 / 未完成 / 已完成
type FilterStatus = 'all' | 'active' | 'completed'
const filterStatus = ref<FilterStatus>('all')

// 根据筛选状态得到要展示的列表
const filteredTodos = computed(() => {
  if (filterStatus.value === 'active') return store.activeTodos
  if (filterStatus.value === 'completed') return store.completedTodos
  return store.todos
})

async function refreshIsOnTop() {
  const w = window as any
  if (w.windowControls?.getAlwaysOnTop) {
    isOnTop.value = await w.windowControls.getAlwaysOnTop()
  }
}

onMounted(async () => {
  store.loadTodos()
  await refreshIsOnTop()
  window.addEventListener('app:pin-changed', refreshIsOnTop)
  window.addEventListener('app:add-todo', openCreate)
})

onUnmounted(() => {
  window.removeEventListener('app:pin-changed', refreshIsOnTop)
  window.removeEventListener('app:add-todo', openCreate)
})

function openCreate() {
  editorMode.value = 'create'
  editingTodo.value = null
  editorVisible.value = true
}

function openEdit(todo: Todo) {
  editorMode.value = 'edit'
  editingTodo.value = todo
  editorVisible.value = true
}

async function handleSave(payload: { id?: string; title: string; description?: string }) {
  if (editorMode.value === 'edit' && payload.id) {
    await store.updateTodo(payload.id, {
      title: payload.title,
      description: payload.description,
    })
  } else {
    await store.addTodo({
      title: payload.title,
      description: payload.description,
    })
  }
}

async function handleToggle(id: string) {
  await store.toggleTodoCompleted(id)
}

// 行内编辑只改标题：保留原 description，避免被 store 当成清空
async function handleUpdateTitle(id: string, title: string) {
  const target = store.todos.find((t) => t.id === id)
  if (!target) return
  await store.updateTodo(id, { title, description: target.description })
}

async function handleDelete(id: string) {
  if (!window.confirm('确定要删除这条待办吗？')) return
  await store.deleteTodo(id)
}

// 切换窗口置顶状态
async function togglePin() {
  const w = window as any
  if (w.windowControls?.toggleAlwaysOnTop) {
    isOnTop.value = await w.windowControls.toggleAlwaysOnTop()
  }
}

// 关闭窗口（隐藏到托盘）
function closeWindow() {
  const w = window as any
  if (w.windowControls?.closeWindow) {
    w.windowControls.closeWindow()
  }
}

</script>

<template>
  <div class="todo-page">
    <div class="note-stack">
      <div class="note-card">
        <header class="note-header">
          <div class="note-header-left">
            <span class="note-title">我的待办</span>
            <span class="note-count">{{ store.activeTodos.length }}</span>
          </div>
          <div class="note-header-right">
            <button type="button" class="btn btn--ghost" @click="togglePin">
              {{ isOnTop ? '取消置顶' : '置顶' }}
            </button>
            <button type="button" class="btn btn--primary" @click="openCreate">新增</button>
            <button type="button" class="btn btn--close" title="关闭" @click="closeWindow">×</button>
          </div>
        </header>

        <div class="note-filter">
          <button
            type="button"
            class="filter-btn"
            :class="{ active: filterStatus === 'all' }"
            @click="filterStatus = 'all'"
          >
            全部
          </button>
          <button
            type="button"
            class="filter-btn"
            :class="{ active: filterStatus === 'active' }"
            @click="filterStatus = 'active'"
          >
            未完成
          </button>
          <button
            type="button"
            class="filter-btn"
            :class="{ active: filterStatus === 'completed' }"
            @click="filterStatus = 'completed'"
          >
            已完成
          </button>
        </div>

        <main class="note-body">
          <div v-if="store.loading" class="note-empty">正在加载...</div>
          <div v-else-if="filteredTodos.length === 0" class="note-empty">
            {{ filterStatus === 'all' ? '暂时还没有待办' : '暂无符合的待办' }}
          </div>
          <div v-else class="note-list">
            <TodoItem
              v-for="todo in filteredTodos"
              :key="todo.id"
              :todo="todo"
              @toggle="handleToggle"
              @edit="openEdit"
              @delete="handleDelete"
              @update-title="handleUpdateTitle"
            />
          </div>
        </main>
      </div>
    </div>

    <TodoEditor
      v-model:visible="editorVisible"
      :mode="editorMode"
      :editing-todo="editingTodo"
      @save="handleSave"
    />
  </div>
</template>

<style scoped>
.todo-page {
  height: 100vh;
  padding: 0;
  display: flex;
  align-items: stretch;
  justify-content: stretch;
  background: transparent;
  box-sizing: border-box;
}

.note-stack {
  position: relative;
  width: 100%;
  height: 100%;
}

.note-stack::before,
.note-stack::after {
  content: '';
  position: absolute;
  inset: 8px -6px;
  border-radius: 14px;
  background: #e4f5ff;
  z-index: 0;
}

.note-stack::after {
  inset: 16px -12px;
  background: #e6f7ff;
}

.note-card {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  border-radius: 14px;
  background: #fffbe6;
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.12);
  padding: 10px 12px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}

.note-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
  -webkit-app-region: drag;
}

.note-header-left {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.note-header-right {
  display: flex;
  align-items: center;
  gap: 4px;
}

.note-title {
  font-size: 16px;
  font-weight: 600;
}

.note-count {
  font-size: 12px;
  color: #999;
}

.note-filter {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 6px;
  -webkit-app-region: no-drag;
}

.filter-btn {
  border: none;
  border-radius: 4px;
  padding: 4px 8px;
  font-size: 12px;
  cursor: pointer;
  background: transparent;
  color: #666;
}

.filter-btn:hover {
  background: rgba(0, 0, 0, 0.06);
  color: #333;
}

.filter-btn.active {
  background: rgba(64, 158, 255, 0.2);
  color: #409eff;
}

.btn--close {
  min-width: 28px;
  padding: 2px 6px;
  font-size: 18px;
  line-height: 1.2;
  color: #999;
  border: none;
  background: transparent;
}

.btn--close:hover {
  color: #333;
  background: rgba(0, 0, 0, 0.06);
}

.note-body {
  flex: 1;
  overflow: auto;
}

.note-empty {
  font-size: 13px;
  color: #999;
  padding-top: 8px;
}

.note-list {
  margin-top: 4px;
}

.btn {
  border-radius: 4px;
  border: 1px solid #dcdfe6;
  padding: 6px 12px;
  font-size: 13px;
  cursor: pointer;
  background-color: #ffffff;
  -webkit-app-region: no-drag;
}

.btn--primary {
  border-color: #409eff;
  background-color: #409eff;
  color: #ffffff;
}

.btn--ghost {
  border-color: transparent;
  background-color: transparent;
}
</style>

