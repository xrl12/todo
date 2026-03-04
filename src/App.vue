<script setup lang="ts">
// 应用根组件：使用路由渲染不同页面（主待办页 / 桌面便签视图）
// 快捷键在 Electron 主进程注册（.todo/config.json），不在此处
import { RouterView } from 'vue-router'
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
