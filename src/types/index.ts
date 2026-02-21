export type Status = '予定' | '作業中' | '完了';

export interface User {
  uid: string;
  email: string;
  displayName: string;
  isApproved: boolean;
  isAdmin: boolean;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: any;
}

export interface FunctionMaster {
  id: string;
  projectId: string; // Add projectId
  system: string;
  function: string;
  screenReport: string;
}

export interface Task {
  id: string;
  projectId: string; // Add projectId
  title: string;
  description: string;
  assignee: string;
  functionId: string;
  startDate: string;
  endDate: string;
  status: Status;
  completedDate?: string;
  createdAt: any;
}

export interface Issue {
  id: string;
  projectId: string; // Add projectId
  title: string;
  description: string;
  assignee: string;
  functionId: string;
  startDate: string;
  endDate: string;
  status: Status;
  completedDate?: string;
  createdAt: any;
}
