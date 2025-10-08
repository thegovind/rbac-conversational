import { promises as fs } from 'fs';
import { join } from 'path';
import { Role, User, Permission, RBACPolicy } from '../models/types.js';

const DATA_DIR = join(process.cwd(), 'data');
const ROLES_FILE = join(DATA_DIR, 'roles.json');
const USERS_FILE = join(DATA_DIR, 'users.json');
const PERMISSIONS_FILE = join(DATA_DIR, 'permissions.json');

class StorageService {
  private roles: Role[] = [];
  private users: User[] = [];
  private permissions: Permission[] = [];

  async initialize(): Promise<void> {
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await this.loadData();
    } catch (error) {
      console.error('Error initializing storage:', error);
      // Initialize with empty data if files don't exist
      await this.saveData();
    }
  }

  private async loadData(): Promise<void> {
    try {
      const [rolesData, usersData, permissionsData] = await Promise.all([
        fs.readFile(ROLES_FILE, 'utf-8').catch(() => '[]'),
        fs.readFile(USERS_FILE, 'utf-8').catch(() => '[]'),
        fs.readFile(PERMISSIONS_FILE, 'utf-8').catch(() => '[]'),
      ]);

      this.roles = JSON.parse(rolesData).map((r: any) => ({
        ...r,
        createdAt: new Date(r.createdAt),
        updatedAt: new Date(r.updatedAt),
      }));

      this.users = JSON.parse(usersData).map((u: any) => ({
        ...u,
        createdAt: new Date(u.createdAt),
        lastLogin: u.lastLogin ? new Date(u.lastLogin) : undefined,
      }));

      this.permissions = JSON.parse(permissionsData);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  }

  private async saveData(): Promise<void> {
    try {
      await Promise.all([
        fs.writeFile(ROLES_FILE, JSON.stringify(this.roles, null, 2)),
        fs.writeFile(USERS_FILE, JSON.stringify(this.users, null, 2)),
        fs.writeFile(PERMISSIONS_FILE, JSON.stringify(this.permissions, null, 2)),
      ]);
    } catch (error) {
      console.error('Error saving data:', error);
      throw error;
    }
  }

  // Role operations
  async getRoles(): Promise<Role[]> {
    return this.roles;
  }

  async getRoleById(id: string): Promise<Role | undefined> {
    return this.roles.find(r => r.id === id);
  }

  async createRole(role: Role): Promise<Role> {
    this.roles.push(role);
    await this.saveData();
    return role;
  }

  async updateRole(id: string, updates: Partial<Role>): Promise<Role | null> {
    const index = this.roles.findIndex(r => r.id === id);
    if (index === -1) return null;

    this.roles[index] = {
      ...this.roles[index],
      ...updates,
      id: this.roles[index].id, // Ensure ID doesn't change
      updatedAt: new Date(),
    };
    await this.saveData();
    return this.roles[index];
  }

  async deleteRole(id: string): Promise<boolean> {
    const initialLength = this.roles.length;
    this.roles = this.roles.filter(r => r.id !== id);
    if (this.roles.length < initialLength) {
      await this.saveData();
      return true;
    }
    return false;
  }

  // User operations
  async getUsers(): Promise<User[]> {
    return this.users;
  }

  async getUserById(id: string): Promise<User | undefined> {
    return this.users.find(u => u.id === id);
  }

  async createUser(user: User): Promise<User> {
    this.users.push(user);
    await this.saveData();
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | null> {
    const index = this.users.findIndex(u => u.id === id);
    if (index === -1) return null;

    this.users[index] = {
      ...this.users[index],
      ...updates,
      id: this.users[index].id, // Ensure ID doesn't change
    };
    await this.saveData();
    return this.users[index];
  }

  async deleteUser(id: string): Promise<boolean> {
    const initialLength = this.users.length;
    this.users = this.users.filter(u => u.id !== id);
    if (this.users.length < initialLength) {
      await this.saveData();
      return true;
    }
    return false;
  }

  // Permission operations
  async getPermissions(): Promise<Permission[]> {
    return this.permissions;
  }

  async getPermissionById(id: string): Promise<Permission | undefined> {
    return this.permissions.find(p => p.id === id);
  }

  async createPermission(permission: Permission): Promise<Permission> {
    this.permissions.push(permission);
    await this.saveData();
    return permission;
  }

  async updatePermission(id: string, updates: Partial<Permission>): Promise<Permission | null> {
    const index = this.permissions.findIndex(p => p.id === id);
    if (index === -1) return null;

    this.permissions[index] = {
      ...this.permissions[index],
      ...updates,
      id: this.permissions[index].id, // Ensure ID doesn't change
    };
    await this.saveData();
    return this.permissions[index];
  }

  async deletePermission(id: string): Promise<boolean> {
    const initialLength = this.permissions.length;
    this.permissions = this.permissions.filter(p => p.id !== id);
    if (this.permissions.length < initialLength) {
      await this.saveData();
      return true;
    }
    return false;
  }

  // Get all data
  async getPolicy(): Promise<RBACPolicy> {
    return {
      roles: this.roles,
      users: this.users,
      permissions: this.permissions,
      roleHierarchy: {},
    };
  }
}

export const storageService = new StorageService();
