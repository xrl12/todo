<script setup lang="ts">
// 应用根组件：使用路由渲染不同页面（主待办页 / 桌面便签视图）
import { RouterView } from 'vue-router'
import { useHotkeys } from './composables/useHotkeys'

// 使用 hotkeys-js 配置全局快捷键（如 Ctrl+Shift+I 打开控制台）
useHotkeys()
</script>

<template>
  <RouterView />
</template>

<style>
html,
body,
#app {
  margin: 0;
  padding: 0;
  height: 100%;
  overflow: hidden;
}
</style>
