export interface Task {
  id: number;
  title: string;
  description: string;
  status: 'pending' | 'completed';
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: number;
  email: string;
  name: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export type TaskFilter = 'all' | 'pending' | 'completed';

export interface TaskFormData {
  title: string;
  description: string;
}

