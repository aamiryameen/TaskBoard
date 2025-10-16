import axios from 'axios';
import { Task, AuthResponse, LoginCredentials, TaskFormData } from '../types';

const API_BASE_URL = 'http://localhost:3000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authService = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const { data: users } = await api.get('/users');
    const user = users.find(
      (u: any) => u.email === credentials.email && u.password === credentials.password
    );
    if (!user) {
      throw new Error('Invalid email or password');
    }
    const token = `mock-token-${Date.now()}`;
    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    };
  },
};

export const tasksService = {
  getTasks: async (page: number = 1, limit: number = 10, filter?: string): Promise<Task[]> => {
    let url = `/tasks?_page=${page}&_limit=${limit}&_sort=createdAt&_order=desc`;
    if (filter && filter !== 'all') {
      url += `&status=${filter}`;
    }
    const { data } = await api.get(url);
    return data;
  },

  getTaskById: async (id: number): Promise<Task> => {
    const { data } = await api.get(`/tasks/${id}`);
    return data;
  },

  createTask: async (taskData: TaskFormData): Promise<Task> => {
    const newTask = {
      ...taskData,
      status: 'pending',
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const { data } = await api.post('/tasks', newTask);
    return data;
  },

  updateTask: async (id: number, taskData: Partial<Task>): Promise<Task> => {
    const updatedTask = {
      ...taskData,
      updatedAt: new Date().toISOString(),
    };
    const { data } = await api.put(`/tasks/${id}`, updatedTask);
    return data;
  },

  toggleTaskCompletion: async (id: number, completed: boolean): Promise<Task> => {
    const status = completed ? 'completed' : 'pending';
    const { data } = await api.patch(`/tasks/${id}`, {
      completed,
      status,
      updatedAt: new Date().toISOString(),
    });
    return data;
  },

  deleteTask: async (id: number): Promise<void> => {
    await api.delete(`/tasks/${id}`);
  },
};
