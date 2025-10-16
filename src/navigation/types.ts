import { Task } from '../types';

export type RootStackParamList = {
  Login: undefined;
  TasksList: undefined;
  TaskDetail: { taskId: number };
  AddEditTask: { task?: Task };
};

