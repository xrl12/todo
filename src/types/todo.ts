// 定义 Todo 数据结构类型，供前端各处复用
export interface Todo {
  id: string
  title: string
  description?: string
  completed: boolean
  createdAt: string
  updatedAt: string
  completedAt?: string
}

