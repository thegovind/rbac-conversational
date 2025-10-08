import { Role, User, Permission, RBACPolicy } from './types';

export class RBACEngine {
  private policy: RBACPolicy;

  constructor(policy: RBACPolicy) {
    this.policy = policy;
  }

  hasPermission(userId: string, resource: string, action: string): boolean {
    const user = this.policy.users.find(u => u.id === userId);
    if (!user || !user.isActive) return false;

    const allPermissions = this.getUserPermissions(userId);
    return allPermissions.some(p => 
      p.resource === resource && p.action === action
    );
  }

  getUserPermissions(userId: string): Permission[] {
    const user = this.policy.users.find(u => u.id === userId);
    if (!user) return [];

    const permissions = new Set<string>();
    
    // Add direct permissions
    if (user.directPermissions) {
      user.directPermissions.forEach(p => permissions.add(p));
    }

    // Add permissions from roles
    const userRoles = this.getUserRoles(userId);
    userRoles.forEach(role => {
      role.permissions.forEach(p => permissions.add(p));
    });

    return Array.from(permissions)
      .map(id => this.policy.permissions.find(p => p.id === id))
      .filter(Boolean) as Permission[];
  }

  getUserRoles(userId: string): Role[] {
    const user = this.policy.users.find(u => u.id === userId);
    if (!user) return [];

    const roles = new Set<string>();
    const queue = [...user.roles];
    
    while (queue.length > 0) {
      const roleId = queue.pop()!;
      if (roles.has(roleId)) continue;
      
      roles.add(roleId);
      const role = this.policy.roles.find(r => r.id === roleId);
      if (role?.parentRoles) {
        queue.push(...role.parentRoles);
      }
    }

    return Array.from(roles)
      .map(id => this.policy.roles.find(r => r.id === id))
      .filter(Boolean) as Role[];
  }

  validateRoleHierarchy(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    const visited = new Set<string>();
    const recursionStack = new Set<string>();

    const checkCycle = (roleId: string): boolean => {
      if (recursionStack.has(roleId)) {
        errors.push(`Circular dependency detected in role hierarchy involving role: ${roleId}`);
        return false;
      }
      
      if (visited.has(roleId)) return true;
      
      visited.add(roleId);
      recursionStack.add(roleId);
      
      const role = this.policy.roles.find(r => r.id === roleId);
      if (role?.parentRoles) {
        for (const parentId of role.parentRoles) {
          if (!checkCycle(parentId)) return false;
        }
      }
      
      recursionStack.delete(roleId);
      return true;
    };

    for (const role of this.policy.roles) {
      if (!visited.has(role.id)) {
        checkCycle(role.id);
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  addRole(role: Omit<Role, 'id' | 'createdAt' | 'updatedAt'>): Role {
    const newRole: Role = {
      ...role,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.policy.roles.push(newRole);
    return newRole;
  }

  assignUserToRole(userId: string, roleId: string): boolean {
    const user = this.policy.users.find(u => u.id === userId);
    const role = this.policy.roles.find(r => r.id === roleId);
    
    if (!user || !role) return false;
    
    if (!user.roles.includes(roleId)) {
      user.roles.push(roleId);
    }
    
    return true;
  }

  revokeUserFromRole(userId: string, roleId: string): boolean {
    const user = this.policy.users.find(u => u.id === userId);
    if (!user) return false;
    
    user.roles = user.roles.filter(r => r !== roleId);
    return true;
  }
}