import { useState } from 'react';
import { useKV } from '@github/spark/hooks';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Role, Permission } from '@/lib/types';
import { Plus, Pencil, Trash, Shield, Users } from '@phosphor-icons/react';
import { toast } from 'sonner';

interface RoleManagementProps {
  roles: Role[];
  permissions: Permission[];
  onRoleCreate: (role: Omit<Role, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onRoleUpdate: (roleId: string, updates: Partial<Role>) => void;
  onRoleDelete: (roleId: string) => void;
}

export function RoleManagement({ 
  roles, 
  permissions, 
  onRoleCreate, 
  onRoleUpdate, 
  onRoleDelete 
}: RoleManagementProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissions: [] as string[],
    parentRoles: [] as string[]
  });

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      permissions: [],
      parentRoles: []
    });
    setEditingRole(null);
  };

  const openCreateDialog = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEditDialog = (role: Role) => {
    setEditingRole(role);
    setFormData({
      name: role.name,
      description: role.description,
      permissions: role.permissions,
      parentRoles: role.parentRoles || []
    });
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error("Role name is required");
      return;
    }

    try {
      if (editingRole) {
        onRoleUpdate(editingRole.id, {
          name: formData.name,
          description: formData.description,
          permissions: formData.permissions,
          parentRoles: formData.parentRoles,
          updatedAt: new Date()
        });
        toast.success("Role updated successfully");
      } else {
        onRoleCreate({
          name: formData.name,
          description: formData.description,
          permissions: formData.permissions,
          parentRoles: formData.parentRoles
        });
        toast.success("Role created successfully");
      }
      
      setDialogOpen(false);
      resetForm();
    } catch (error) {
      toast.error("Failed to save role");
    }
  };

  const handleDeleteRole = (roleId: string) => {
    if (window.confirm("Are you sure you want to delete this role?")) {
      try {
        onRoleDelete(roleId);
        toast.success("Role deleted successfully");
      } catch (error) {
        toast.error("Failed to delete role");
      }
    }
  };

  const togglePermission = (permissionId: string) => {
    setFormData(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permissionId)
        ? prev.permissions.filter(p => p !== permissionId)
        : [...prev.permissions, permissionId]
    }));
  };

  const toggleParentRole = (roleId: string) => {
    setFormData(prev => ({
      ...prev,
      parentRoles: prev.parentRoles.includes(roleId)
        ? prev.parentRoles.filter(r => r !== roleId)
        : [...prev.parentRoles, roleId]
    }));
  };

  const getPermissionName = (permissionId: string) => {
    const permission = permissions.find(p => p.id === permissionId);
    return permission ? `${permission.resource}:${permission.action}` : permissionId;
  };

  const getRoleName = (roleId: string) => {
    const role = roles.find(r => r.id === roleId);
    return role?.name || roleId;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="w-6 h-6" />
            Role Management
          </h2>
          <p className="text-muted-foreground">Create and manage user roles with permissions</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreateDialog}>
              <Plus className="w-4 h-4 mr-2" />
              Create Role
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingRole ? 'Edit Role' : 'Create New Role'}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Role Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Admin, Editor, Viewer"
                    required
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe the role's purpose and responsibilities"
                  rows={3}
                />
              </div>

              <div>
                <Label>Permissions</Label>
                <div className="border rounded-md p-4 max-h-48 overflow-y-auto">
                  {permissions.length === 0 ? (
                    <p className="text-muted-foreground text-sm">No permissions available</p>
                  ) : (
                    <div className="space-y-2">
                      {permissions.map((permission) => (
                        <div key={permission.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={permission.id}
                            checked={formData.permissions.includes(permission.id)}
                            onCheckedChange={() => togglePermission(permission.id)}
                          />
                          <Label htmlFor={permission.id} className="flex-1 cursor-pointer">
                            <span className="font-medium">
                              {permission.resource}:{permission.action}
                            </span>
                            <span className="text-sm text-muted-foreground block">
                              {permission.description}
                            </span>
                          </Label>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <Label>Parent Roles (Inheritance)</Label>
                <div className="border rounded-md p-4 max-h-32 overflow-y-auto">
                  {roles.filter(r => r.id !== editingRole?.id).length === 0 ? (
                    <p className="text-muted-foreground text-sm">No other roles available</p>
                  ) : (
                    <div className="space-y-2">
                      {roles
                        .filter(r => r.id !== editingRole?.id)
                        .map((role) => (
                          <div key={role.id} className="flex items-center space-x-2">
                            <Checkbox
                              id={`parent-${role.id}`}
                              checked={formData.parentRoles.includes(role.id)}
                              onCheckedChange={() => toggleParentRole(role.id)}
                            />
                            <Label htmlFor={`parent-${role.id}`} className="cursor-pointer">
                              {role.name}
                            </Label>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {editingRole ? 'Update Role' : 'Create Role'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Existing Roles
          </CardTitle>
        </CardHeader>
        <CardContent>
          {roles.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Shield className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No roles created yet</p>
              <p className="text-sm">Create your first role to get started</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Permissions</TableHead>
                  <TableHead>Parent Roles</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {roles.map((role) => (
                  <TableRow key={role.id}>
                    <TableCell className="font-medium">{role.name}</TableCell>
                    <TableCell>{role.description}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {role.permissions.slice(0, 3).map((permId) => (
                          <Badge key={permId} variant="secondary" className="text-xs">
                            {getPermissionName(permId)}
                          </Badge>
                        ))}
                        {role.permissions.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{role.permissions.length - 3} more
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {(role.parentRoles || []).map((roleId) => (
                          <Badge key={roleId} variant="outline" className="text-xs">
                            {getRoleName(roleId)}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>{new Date(role.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditDialog(role)}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteRole(role.id)}
                        >
                          <Trash className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}