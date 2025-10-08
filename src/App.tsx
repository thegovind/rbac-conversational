import { useState, useEffect } from 'react';
import { useKV } from '@github/spark/hooks';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Toaster } from '@/components/ui/sonner';
import { RBACAgent } from '@/components/rbac-agent';
import { RoleManagement } from '@/components/role-management';
import { UserManagement } from '@/components/user-management';
import { PermissionManagement } from '@/components/permission-management';
import { Role, User, Permission, RBACPolicy, RBACOperation } from '@/lib/types';
import { RBACEngine } from '@/lib/rbac-engine';
import { Shield, Users, Key, ChatCircle, ChartBar } from '@phosphor-icons/react';
import { toast } from 'sonner';

function App() {
  const [roles, setRoles] = useKV<Role[]>('rbac-roles', []);
  const [users, setUsers] = useKV<User[]>('rbac-users', []);
  const [permissions, setPermissions] = useKV<Permission[]>('rbac-permissions', []);
  const [rbacEngine, setRbacEngine] = useState<RBACEngine | null>(null);

  // Initialize RBAC engine when data changes
  useEffect(() => {
    const policy: RBACPolicy = {
      roles: roles || [],
      users: users || [],
      permissions: permissions || [],
      roleHierarchy: {}
    };
    
    setRbacEngine(new RBACEngine(policy));
  }, [roles, users, permissions]);

  // Role management handlers
  const handleRoleCreate = (roleData: Omit<Role, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newRole: Role = {
      ...roleData,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    setRoles((prev) => [...(prev || []), newRole]);
  };

  const handleRoleUpdate = (roleId: string, updates: Partial<Role>) => {
    setRoles((prev) =>
      (prev || []).map(role =>
        role.id === roleId ? { ...role, ...updates, updatedAt: new Date() } : role
      )
    );
  };

  const handleRoleDelete = (roleId: string) => {
    setRoles((prev) => (prev || []).filter(role => role.id !== roleId));
    // Also remove role from users
    setUsers((prev) =>
      (prev || []).map(user => ({
        ...user,
        roles: user.roles.filter(r => r !== roleId)
      }))
    );
  };

  // User management handlers
  const handleUserCreate = (userData: Omit<User, 'id' | 'createdAt'>) => {
    const newUser: User = {
      ...userData,
      id: crypto.randomUUID(),
      createdAt: new Date()
    };
    setUsers((prev) => [...(prev || []), newUser]);
  };

  const handleUserUpdate = (userId: string, updates: Partial<User>) => {
    setUsers((prev) =>
      (prev || []).map(user =>
        user.id === userId ? { ...user, ...updates } : user
      )
    );
  };

  const handleUserDelete = (userId: string) => {
    setUsers((prev) => (prev || []).filter(user => user.id !== userId));
  };

  // Permission management handlers
  const handlePermissionCreate = (permissionData: Omit<Permission, 'id'>) => {
    const newPermission: Permission = {
      ...permissionData,
      id: crypto.randomUUID()
    };
    setPermissions((prev) => [...(prev || []), newPermission]);
  };

  const handlePermissionUpdate = (permissionId: string, updates: Partial<Permission>) => {
    setPermissions((prev) =>
      (prev || []).map(permission =>
        permission.id === permissionId ? { ...permission, ...updates } : permission
      )
    );
  };

  const handlePermissionDelete = (permissionId: string) => {
    setPermissions((prev) => (prev || []).filter(permission => permission.id !== permissionId));
    // Also remove permission from roles
    setRoles((prev) =>
      (prev || []).map(role => ({
        ...role,
        permissions: role.permissions.filter(p => p !== permissionId)
      }))
    );
  };

  const handleOperationExecuted = (operation: RBACOperation) => {
    // Handle operations executed by the conversational agent
    console.log('Operation executed:', operation);
  };

  const stats = {
    totalRoles: roles?.length || 0,
    totalUsers: users?.length || 0,
    totalPermissions: permissions?.length || 0,
    activeUsers: users?.filter(u => u.isActive).length || 0
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8 text-primary" />
            RBAC Management System
          </h1>
          <p className="text-muted-foreground">
            Comprehensive Role-Based Access Control with intelligent conversational assistance
          </p>
          
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Roles</p>
                  <p className="text-2xl font-bold">{stats.totalRoles}</p>
                </div>
                <Shield className="w-8 h-8 text-primary" />
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Users</p>
                  <p className="text-2xl font-bold">{stats.totalUsers}</p>
                </div>
                <Users className="w-8 h-8 text-primary" />
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Permissions</p>
                  <p className="text-2xl font-bold">{stats.totalPermissions}</p>
                </div>
                <Key className="w-8 h-8 text-primary" />
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Users</p>
                  <p className="text-2xl font-bold">{stats.activeUsers}</p>
                </div>
                <Badge variant={stats.activeUsers > 0 ? 'default' : 'secondary'}>
                  {stats.activeUsers > 0 ? 'Online' : 'Offline'}
                </Badge>
              </div>
            </Card>
          </div>
        </div>

        <Tabs defaultValue="agent" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="agent" className="flex items-center gap-2">
              <ChatCircle className="w-4 h-4" />
              RBAC Agent
            </TabsTrigger>
            <TabsTrigger value="roles" className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Roles
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Users
            </TabsTrigger>
            <TabsTrigger value="permissions" className="flex items-center gap-2">
              <Key className="w-4 h-4" />
              Permissions
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <ChartBar className="w-4 h-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="agent">
            {rbacEngine ? (
              <RBACAgent 
                rbacEngine={rbacEngine}
                onOperationExecuted={handleOperationExecuted}
              />
            ) : (
              <Card className="p-8 text-center">
                <p className="text-muted-foreground">Initializing RBAC system...</p>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="roles">
            <RoleManagement
              roles={roles || []}
              permissions={permissions || []}
              onRoleCreate={handleRoleCreate}
              onRoleUpdate={handleRoleUpdate}
              onRoleDelete={handleRoleDelete}
            />
          </TabsContent>

          <TabsContent value="users">
            <UserManagement
              users={users || []}
              roles={roles || []}
              onUserCreate={handleUserCreate}
              onUserUpdate={handleUserUpdate}
              onUserDelete={handleUserDelete}
            />
          </TabsContent>

          <TabsContent value="permissions">
            <PermissionManagement
              permissions={permissions || []}
              onPermissionCreate={handlePermissionCreate}
              onPermissionUpdate={handlePermissionUpdate}
              onPermissionDelete={handlePermissionDelete}
            />
          </TabsContent>

          <TabsContent value="analytics">
            <Card className="p-8 text-center">
              <ChartBar className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
              <h3 className="text-lg font-semibold mb-2">Analytics Dashboard</h3>
              <p className="text-muted-foreground">
                Advanced analytics and reporting features coming soon.
                Monitor role assignments, permission usage, and security insights.
              </p>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      
      <Toaster />
    </div>
  );
}

export default App;