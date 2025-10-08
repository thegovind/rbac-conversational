export interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string;
  description: string;
}

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  parentRoles?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  username: string;
  email: string;
  roles: string[];
  directPermissions?: string[];
  isActive: boolean;
  createdAt: Date;
  lastLogin?: Date;
}

export interface RBACPolicy {
  roles: Role[];
  permissions: Permission[];
  users: User[];
  roleHierarchy: Record<string, string[]>;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatRequest {
  message: string;
  history?: ChatMessage[];
}

export interface ChatResponse {
  intent: string;
  parameters: Record<string, any>;
  response: string;
  suggestedActions: string[];
  operationResult?: any;
}

export type Resource = 'users' | 'roles' | 'permissions' | 'reports' | 'settings';
export type Action = 'create' | 'read' | 'update' | 'delete' | 'assign' | 'revoke';
