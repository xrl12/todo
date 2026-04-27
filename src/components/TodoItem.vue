<!-- 单条 Todo 项渲染组件，负责展示标题、备注以及完成/编辑/删除操作 -->
<script setup lang="ts">
import { nextTick, ref } from 'vue'
import type { Todo } from '../types/todo'

const props = defineProps<{
  todo: Todo
}>()

const emits = defineEmits<{
  (e: 'toggle', id: string): void
  (e: 'edit', todo: Todo): void
  (e: 'delete', id: string): void
  (e: 'update-title', id: string, title: string): void
}>()

// 行内编辑标题相关状态：editing 控制是否处于编辑模式，draftTitle 暂存输入
const editing = ref(false)
const draftTitle = ref('')
const inputRef = ref<HTMLInputElement | null>(null)

function onToggle() {
  emits('toggle', props.todo.id)
}

function onEdit() {
  emits('edit', props.todo)
}

function onDelete() {
  emits('delete', props.todo.id)
}

async function startEdit() {
  if (editing.value) return
  draftTitle.value = props.todo.title
  editing.value = true
  await nextTick()
  inputRef.value?.focus()
  inputRef.value?.select()
}

// 提交行内编辑：空标题或与原值相同时直接放弃，不触发更新
function commitEdit() {
  if (!editing.value) return
  const next = draftTitle.value.trim()
  editing.value = false
  if (!next) return
  if (next === props.todo.title) return
  emits('update-title', props.todo.id, next)
}

function cancelEdit() {
  editing.value = false
  draftTitle.value = props.todo.title
}
</script>

<template>
  <div class="todo-item" :class="{ 'todo-item--completed': todo.completed }">
    <div class="todo-item__left">
      <input
        type="checkbox"
        class="todo-item__checkbox"
        :checked="todo.completed"
        @change="onToggle"
      />
      <div class="todo-item__text">
        <input
          v-if="editing"
          ref="inputRef"
          v-model="draftTitle"
          class="todo-item__title-input"
          type="text"
          @keyup.enter="commitEdit"
          @keyup.esc="cancelEdit"
          @blur="commitEdit"
        />
        <div v-else class="todo-item__title" @click="startEdit">
          {{ todo.title }}
        </div>
        <div v-if="todo.description" class="todo-item__description">
          {{ todo.description }}
        </div>
      </div>
    </div>

    <div class="todo-item__actions">
      <button type="button" class="btn btn--text" @click="onEdit">编辑</button>
      <button type="button" class="btn btn--danger" @click="onDelete">删除</button>
    </div>
  </div>
</template>

<style scoped>
.todo-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 0;
  gap: 6px;
}

.todo-item + .todo-item {
  margin-top: 2px;
}

.todo-item--completed {
  opacity: 0.7;
}

.todo-item__left {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  flex: 1;
  min-width: 0;
}

.todo-item__checkbox {
  margin-top: 2px;
  cursor: pointer;
}

.todo-item__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  min-width: 0;
}

.todo-item__title {
  font-size: 14px;
  font-weight: 400;
  cursor: text;
  word-break: break-word;
}

.todo-item__title-input {
  font-size: 14px;
  font-weight: 400;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 2px 6px;
  outline: none;
  background-color: #ffffff;
  width: 100%;
  box-sizing: border-box;
}

.todo-item__title-input:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 1px rgba(64, 158, 255, 0.2);
}

.todo-item__description {
  font-size: 12px;
  color: #666666;
}

.todo-item__actions {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.btn {
  border: none;
  border-radius: 4px;
  padding: 4px 8px;
  cursor: pointer;
  font-size: 12px;
}

.btn--text {
  background-color: transparent;
  color: #409eff;
}

.btn--danger {
  background-color: #f56c6c;
  color: #ffffff;
}
</style>
