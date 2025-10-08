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
  id: string;
  content: string;
  sender: 'user' | 'agent';
  timestamp: Date;
  context?: any;
}

export interface RBACOperation {
  type: 'create_role' | 'assign_permission' | 'assign_user' | 'explain' | 'query';
  params: any;
  success?: boolean;
  result?: any;
}

export type Resource = 'users' | 'roles' | 'permissions' | 'reports' | 'settings';
export type Action = 'create' | 'read' | 'update' | 'delete' | 'assign' | 'revoke';