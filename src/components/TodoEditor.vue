<!-- 新增/编辑 Todo 的表单组件，负责收集标题和备注，并在保存时把数据回传给父组件 -->
<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import type { Todo } from '../types/todo'

const props = defineProps<{
  visible: boolean
  mode: 'create' | 'edit'
  editingTodo: Todo | null
}>()

const emits = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'save', payload: { id?: string; title: string; description?: string }): void
}>()

const title = ref('')
const description = ref('')

const dialogTitle = computed(() => (props.mode === 'create' ? '新增待办' : '编辑待办'))

watch(
  () => props.visible,
  (val) => {
    if (val) {
      if (props.mode === 'edit' && props.editingTodo) {
        title.value = props.editingTodo.title
        description.value = props.editingTodo.description ?? ''
      } else {
        title.value = ''
        description.value = ''
      }
    }
  }
)

function close() {
  emits('update:visible', false)
}

function onSubmit() {
  if (!title.value.trim()) {
    return
  }
  emits('save', {
    id: props.mode === 'edit' ? props.editingTodo?.id : undefined,
    title: title.value,
    description: description.value,
  })
  close()
}
</script>

<template>
  <div v-if="visible" class="dialog-backdrop">
    <div class="dialog">
      <h2 class="dialog__title">
        {{ dialogTitle }}
      </h2>
      <div class="dialog__body">
        <label class="field">
          <span class="field__label">标题（必填）</span>
          <input
            v-model="title"
            class="field__input"
            type="text"
            placeholder="请输入待办标题"
            @keyup.enter="onSubmit"
          />
        </label>

        <label class="field">
          <span class="field__label">备注（可选）</span>
          <textarea
            v-model="description"
            class="field__textarea"
            rows="3"
            placeholder="补充说明"
          />
        </label>
      </div>
      <div class="dialog__footer">
        <button type="button" class="btn" @click="close">取消</button>
        <button
          type="button"
          class="btn btn--primary"
          :disabled="!title.trim()"
          @click="onSubmit"
        >
          保存
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dialog-backdrop {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.dialog {
  width: 420px;
  max-width: 90vw;
  background-color: #ffffff;
  border-radius: 10px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12);
  padding: 16px 18px 12px;
}

.dialog__title {
  margin: 0 0 12px;
  font-size: 18px;
}

.dialog__body {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.dialog__footer {
  margin-top: 14px;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.field__label {
  font-size: 13px;
}

.field__input,
.field__textarea {
  border-radius: 6px;
  border: 1px solid #dcdfe6;
  padding: 6px 8px;
  font-size: 13px;
  outline: none;
}

.field__input:focus,
.field__textarea:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 1px rgba(64, 158, 255, 0.2);
}

.btn {
  border-radius: 4px;
  border: 1px solid #dcdfe6;
  padding: 4px 10px;
  font-size: 13px;
  cursor: pointer;
  background-color: #ffffff;
}

.btn--primary {
  border-color: #409eff;
  background-color: #409eff;
  color: #ffffff;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>

