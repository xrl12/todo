<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useTodoStore } from '../stores/todoStore'
import type { Todo } from '../types/todo'

const store = useTodoStore()

const newTitle = ref('')

const editingId = ref<string | null>(null)
const editingTitle = ref('')

const pinnedTodos = computed(() => store.pinnedTodos)
const normalTodos = computed(() => store.normalTodos)
const completedTodos = computed(() => store.completedTodos)
const totalCount = computed(() => store.totalCount)

async function addTask() {
  const title = newTitle.value.trim()
  if (!title) {
    ElMessage.warning('任务内容不能为空')
    return
  }
  await store.addTodo({ title })
  newTitle.value = ''
}

function startEdit(todo: Todo) {
  editingId.value = todo.id
  editingTitle.value = todo.title
}

function cancelEdit() {
  editingId.value = null
  editingTitle.value = ''
}

async function saveEdit(todo: Todo) {
  const title = editingTitle.value.trim()
  if (!title) {
    ElMessage.warning('任务内容不能为空')
    return
  }
  await store.updateTodo(todo.id, { title, description: todo.description })
  cancelEdit()
}

async function toggleCompleted(todo: Todo) {
  await store.toggleTodoCompleted(todo.id)
}

async function togglePinned(todo: Todo) {
  await store.toggleTodoPinned(todo.id)
}

async function deleteTask(todo: Todo) {
  await ElMessageBox.confirm('确定要删除这个任务吗？', '提示', {
    type: 'warning',
  })
  await store.deleteTodo(todo.id)
  ElMessage.success('删除成功')
}

async function clearCompleted() {
  await ElMessageBox.confirm('确定要清空所有已完成任务吗？', '提示', {
    type: 'warning',
  })
  await store.clearCompleted()
  ElMessage.success('已清空已完成任务')
}
</script>

<template>
  <el-card class="todo-card" shadow="always">
    <div class="header">
      <h2 class="header-title">Todo 任务管理</h2>
    </div>

    <div class="add-section">
      <el-input
        v-model="newTitle"
        placeholder="输入新任务..."
        @keyup.enter.native="addTask"
      >
        <template #append>
          <el-button type="primary" @click="addTask">添加</el-button>
        </template>
      </el-input>
    </div>

    <el-scrollbar class="list-section">
      <div v-if="pinnedTodos.length" class="block">
        <div class="block-header pinned">
          <span>置顶任务</span>
        </div>
        <div class="block-body">
          <div
            v-for="todo in pinnedTodos"
            :key="todo.id"
            class="task-row"
          >
            <div class="task-main">
              <el-checkbox
                :model-value="todo.completed"
                @change="() => toggleCompleted(todo)"
              />
              <div class="task-title-wrap">
                <span
                  v-if="editingId !== todo.id"
                  class="task-title"
                >
                  {{ todo.title }}
                </span>
                <el-input
                  v-else
                  v-model="editingTitle"
                  size="small"
                  class="task-edit-input"
                />
                <el-tag size="small" effect="light" type="info">置顶</el-tag>
              </div>
            </div>
            <div class="task-actions">
              <el-button
                v-if="editingId !== todo.id"
                type="primary"
                text
                size="small"
                @click="startEdit(todo)"
              >
                编辑
              </el-button>
              <el-button
                v-else
                type="success"
                text
                size="small"
                @click="saveEdit(todo)"
              >
                保存
              </el-button>
              <el-button
                v-if="editingId === todo.id"
                text
                size="small"
                @click="cancelEdit"
              >
                取消
              </el-button>
              <el-button text size="small" @click="togglePinned(todo)">
                取消置顶
              </el-button>
              <el-button type="danger" text size="small" @click="deleteTask(todo)">
                删除
              </el-button>
            </div>
          </div>
        </div>
      </div>

      <div class="block">
        <div class="block-header normal">
          <span>我的任务</span>
        </div>
        <div class="block-body">
          <div
            v-for="todo in normalTodos"
            :key="todo.id"
            class="task-row"
          >
            <div class="task-main">
              <el-checkbox
                :model-value="todo.completed"
                @change="() => toggleCompleted(todo)"
              />
              <div class="task-title-wrap">
                <span
                  v-if="editingId !== todo.id"
                  class="task-title"
                >
                  {{ todo.title }}
                </span>
                <el-input
                  v-else
                  v-model="editingTitle"
                  size="small"
                  class="task-edit-input"
                />
              </div>
            </div>
            <div class="task-actions">
              <el-button
                v-if="editingId !== todo.id"
                type="primary"
                text
                size="small"
                @click="startEdit(todo)"
              >
                编辑
              </el-button>
              <el-button
                v-else
                type="success"
                text
                size="small"
                @click="saveEdit(todo)"
              >
                保存
              </el-button>
              <el-button
                v-if="editingId === todo.id"
                text
                size="small"
                @click="cancelEdit"
              >
                取消
              </el-button>
              <el-button text size="small" @click="togglePinned(todo)">
                置顶
              </el-button>
              <el-button type="danger" text size="small" @click="deleteTask(todo)">
                删除
              </el-button>
            </div>
          </div>

          <div
            v-if="!normalTodos.length && !pinnedTodos.length && !completedTodos.length"
            class="empty"
          >
            暂时还没有任务，先添加一条吧～
          </div>
        </div>
      </div>

      <div v-if="completedTodos.length" class="block">
        <div class="block-body">
          <div
            v-for="todo in completedTodos"
            :key="todo.id"
            class="task-row completed"
          >
            <div class="task-main">
              <el-checkbox
                :model-value="todo.completed"
                @change="() => toggleCompleted(todo)"
              />
              <div class="task-title-wrap">
                <span class="task-title task-title--completed">
                  {{ todo.title }}
                </span>
              </div>
            </div>
            <div class="task-actions">
              <el-button text size="small" @click="startEdit(todo)">
                编辑
              </el-button>
              <el-button text size="small" @click="togglePinned(todo)">
                置顶
              </el-button>
              <el-button type="danger" text size="small" @click="deleteTask(todo)">
                删除
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </el-scrollbar>

    <div class="footer">
      <div>
        共 <span class="footer-count">{{ totalCount }}</span> 个任务
      </div>
      <el-button
        v-if="completedTodos.length"
        type="primary"
        text
        @click="clearCompleted"
      >
        清空已完成
      </el-button>
    </div>
  </el-card>
</template>

<style scoped>
.todo-card {
  width: 100%;
  max-width: 448px;
  height: 100%;
  max-height: 482px;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.header {
  padding-bottom: 0;
}
.header-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
}

.add-section {
  padding: 12px 0;
}

.list-section {
  flex: 1;
  /* 避免左右负 margin 导致内容超出窗口 */
  margin: 0;
  padding: 0 4px;
  box-sizing: border-box;
}

.block {
  padding-bottom: 8px;
}

.block-header {
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 500;
}
.block-header.pinned {
  background-color: #eff6ff;
}
.block-header.normal {
  background-color: #f9fafb;
}

.block-body {
  padding: 8px 0;
}

.task-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
}
.task-row.completed .task-title--completed {
  color: #909399;
}

.task-main {
  display: flex;
  align-items: center;
  gap: 8px;
}

.task-title-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.task-title {
  font-size: 15px;
}
.task-title--completed {
  color: #909399;
}

.task-edit-input {
  width: 260px;
}

.task-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.empty {
  font-size: 13px;
  color: #999;
}

.footer {
  border-top: 1px solid #f2f2f2;
  margin-top: 8px;
  padding-top: 8px;
  display: flex;
  justify-content: space-between;
  font-size: 13px;
}
.footer-count {
  color: #1e88e5;
  font-weight: 500;
}
</style>

