// 应用路由配置：当前只有一个主待办便签页面。用 hash 模式以便 file:// 直接打开 HTML 时也能用
import { createRouter, createWebHashHistory } from 'vue-router'
import TodoList from '../components/TodoList.vue'
import TodoBoardElement from '../components/TodoBoardElement.vue'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/board',
      component: TodoList,
    },
    {
      path: '/',
      component: TodoBoardElement,
    },
  ],
})

export default router
