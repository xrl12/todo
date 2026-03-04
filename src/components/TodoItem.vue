<!-- 单条 Todo 项渲染组件，负责展示标题、备注以及完成/编辑/删除操作 -->
<script setup lang="ts">
import type { Todo } from '../types/todo'

const props = defineProps<{
  todo: Todo
}>()

const emits = defineEmits<{
  (e: 'toggle', id: string): void
  (e: 'edit', todo: Todo): void
  (e: 'delete', id: string): void
}>()

function onToggle() {
  emits('toggle', props.todo.id)
}

function onEdit() {
  emits('edit', props.todo)
}

function onDelete() {
  emits('delete', props.todo.id)
}
</script>

<template>
  <div class="todo-item" :class="{ 'todo-item--completed': todo.completed }">
    <label class="todo-item__left" @dblclick="onEdit">
      <input type="checkbox" :checked="todo.completed" @change="onToggle" />
      <div class="todo-item__text">
        <div class="todo-item__title">
          {{ todo.title }}
        </div>
        <div v-if="todo.description" class="todo-item__description">
          {{ todo.description }}
        </div>
      </div>
    </label>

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
}

.todo-item__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.todo-item__title {
  font-size: 14px;
  font-weight: 400;
}

.todo-item__description {
  font-size: 12px;
  color: #666666;
}

.todo-item__actions {
  display: flex;
  align-items: center;
  gap: 4px;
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

