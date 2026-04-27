// 定义 Todo 数据结构类型，供前端各处复用
export interface Todo {
  id: string
  title: string
  description?: string
  completed: boolean
  /** 是否置顶，用于“置顶任务”分区 */
  pinned?: boolean
  createdAt: string
  updatedAt: string
  completedAt?: string
}

