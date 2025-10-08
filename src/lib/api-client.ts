import { Role, User, Permission, RBACPolicy } from './types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002/api';

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Request failed' }));
        throw new Error(error.error || `HTTP ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Roles API
  async getRoles(): Promise<Role[]> {
    return this.request<Role[]>('/roles');
  }

  async getRoleById(id: string): Promise<Role> {
    return this.request<Role>(`/roles/${id}`);
  }

  async createRole(role: Omit<Role, 'id' | 'createdAt' | 'updatedAt'>): Promise<Role> {
    return this.request<Role>('/roles', {
      method: 'POST',
      body: JSON.stringify(role),
    });
  }

  async updateRole(id: string, updates: Partial<Role>): Promise<Role> {
    return this.request<Role>(`/roles/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteRole(id: string): Promise<void> {
    await this.request<void>(`/roles/${id}`, {
      method: 'DELETE',
    });
  }

  // Users API
  async getUsers(): Promise<User[]> {
    return this.request<User[]>('/users');
  }

  async getUserById(id: string): Promise<User> {
    return this.request<User>(`/users/${id}`);
  }

  async createUser(user: Omit<User, 'id' | 'createdAt'>): Promise<User> {
    return this.request<User>('/users', {
      method: 'POST',
      body: JSON.stringify(user),
    });
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    return this.request<User>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteUser(id: string): Promise<void> {
    await this.request<void>(`/users/${id}`, {
      method: 'DELETE',
    });
  }

  // Permissions API
  async getPermissions(): Promise<Permission[]> {
    return this.request<Permission[]>('/permissions');
  }

  async getPermissionById(id: string): Promise<Permission> {
    return this.request<Permission>(`/permissions/${id}`);
  }

  async createPermission(permission: Omit<Permission, 'id'>): Promise<Permission> {
    return this.request<Permission>('/permissions', {
      method: 'POST',
      body: JSON.stringify(permission),
    });
  }

  async updatePermission(id: string, updates: Partial<Permission>): Promise<Permission> {
    return this.request<Permission>(`/permissions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deletePermission(id: string): Promise<void> {
    await this.request<void>(`/permissions/${id}`, {
      method: 'DELETE',
    });
  }

  // Chat API
  async sendChatMessage(message: string, history?: any[]): Promise<any> {
    return this.request<any>('/chat', {
      method: 'POST',
      body: JSON.stringify({ message, history }),
    });
  }

  // Stats API
  async getStats(): Promise<any> {
    return this.request<any>('/stats');
  }
}

export const apiClient = new ApiClient();
