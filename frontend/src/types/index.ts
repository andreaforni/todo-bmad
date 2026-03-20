export interface Todo {
  id: string
  description: string
  completed: boolean
  createdAt: string
}

export interface ApiError {
  error: string
  statusCode: number
}

export interface CreateTodoInput {
  description: string
}
