import { useState, useEffect } from 'react';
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
import { useRoles, useUsers, usePermissions } from '@/hooks/useBackendData';

function App() {
  const { roles, createRole, updateRole, deleteRole } = useRoles();
  const { users, createUser, updateUser, deleteUser } = useUsers();
  const { permissions, createPermission, updatePermission, deletePermission } = usePermissions();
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
  const handleRoleCreate = async (roleData: Omit<Role, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      await createRole(roleData);
      toast.success('Role created successfully');
    } catch (error) {
      toast.error('Failed to create role');
      console.error('Error creating role:', error);
    }
  };

  const handleRoleUpdate = async (roleId: string, updates: Partial<Role>) => {
    try {
      await updateRole(roleId, updates);
      toast.success('Role updated successfully');
    } catch (error) {
      toast.error('Failed to update role');
      console.error('Error updating role:', error);
    }
  };

  const handleRoleDelete = async (roleId: string) => {
    try {
      await deleteRole(roleId);
      toast.success('Role deleted successfully');
    } catch (error) {
      toast.error('Failed to delete role');
      console.error('Error deleting role:', error);
    }
  };

  // User management handlers
  const handleUserCreate = async (userData: Omit<User, 'id' | 'createdAt'>) => {
    try {
      await createUser(userData);
      toast.success('User created successfully');
    } catch (error) {
      toast.error('Failed to create user');
      console.error('Error creating user:', error);
    }
  };

  const handleUserUpdate = async (userId: string, updates: Partial<User>) => {
    try {
      await updateUser(userId, updates);
      toast.success('User updated successfully');
    } catch (error) {
      toast.error('Failed to update user');
      console.error('Error updating user:', error);
    }
  };

  const handleUserDelete = async (userId: string) => {
    try {
      await deleteUser(userId);
      toast.success('User deleted successfully');
    } catch (error) {
      toast.error('Failed to delete user');
      console.error('Error deleting user:', error);
    }
  };

  // Permission management handlers
  const handlePermissionCreate = async (permissionData: Omit<Permission, 'id'>) => {
    try {
      await createPermission(permissionData);
      toast.success('Permission created successfully');
    } catch (error) {
      toast.error('Failed to create permission');
      console.error('Error creating permission:', error);
    }
  };

  const handlePermissionUpdate = async (permissionId: string, updates: Partial<Permission>) => {
    try {
      await updatePermission(permissionId, updates);
      toast.success('Permission updated successfully');
    } catch (error) {
      toast.error('Failed to update permission');
      console.error('Error updating permission:', error);
    }
  };

  const handlePermissionDelete = async (permissionId: string) => {
    try {
      await deletePermission(permissionId);
      toast.success('Permission deleted successfully');
    } catch (error) {
      toast.error('Failed to delete permission');
      console.error('Error deleting permission:', error);
    }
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