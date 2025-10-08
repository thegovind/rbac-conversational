import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Permission, Resource, Action } from '@/lib/types';
import { Plus, Pencil, Trash, Key, GridFour } from '@phosphor-icons/react';
import { toast } from 'sonner';

interface PermissionManagementProps {
  permissions: Permission[];
  onPermissionCreate: (permission: Omit<Permission, 'id'>) => void;
  onPermissionUpdate: (permissionId: string, updates: Partial<Permission>) => void;
  onPermissionDelete: (permissionId: string) => void;
}

const RESOURCES: Resource[] = ['users', 'roles', 'permissions', 'reports', 'settings'];
const ACTIONS: Action[] = ['create', 'read', 'update', 'delete', 'assign', 'revoke'];

export function PermissionManagement({ 
  permissions, 
  onPermissionCreate, 
  onPermissionUpdate, 
  onPermissionDelete 
}: PermissionManagementProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPermission, setEditingPermission] = useState<Permission | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    resource: '' as Resource | '',
    action: '' as Action | '',
    description: ''
  });

  const resetForm = () => {
    setFormData({
      name: '',
      resource: '',
      action: '',
      description: ''
    });
    setEditingPermission(null);
  };

  const openCreateDialog = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEditDialog = (permission: Permission) => {
    setEditingPermission(permission);
    setFormData({
      name: permission.name,
      resource: permission.resource as Resource,
      action: permission.action as Action,
      description: permission.description
    });
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.resource || !formData.action) {
      toast.error("Name, resource, and action are required");
      return;
    }

    try {
      if (editingPermission) {
        onPermissionUpdate(editingPermission.id, {
          name: formData.name,
          resource: formData.resource,
          action: formData.action,
          description: formData.description
        });
        toast.success("Permission updated successfully");
      } else {
        onPermissionCreate({
          name: formData.name,
          resource: formData.resource,
          action: formData.action,
          description: formData.description
        });
        toast.success("Permission created successfully");
      }
      
      setDialogOpen(false);
      resetForm();
    } catch (error) {
      toast.error("Failed to save permission");
    }
  };

  const handleDeletePermission = (permissionId: string) => {
    if (window.confirm("Are you sure you want to delete this permission?")) {
      try {
        onPermissionDelete(permissionId);
        toast.success("Permission deleted successfully");
      } catch (error) {
        toast.error("Failed to delete permission");
      }
    }
  };

  // Group permissions by resource for the matrix view
  const permissionMatrix = RESOURCES.reduce((acc, resource) => {
    acc[resource] = ACTIONS.map(action => {
      return permissions.find(p => p.resource === resource && p.action === action);
    });
    return acc;
  }, {} as Record<Resource, (Permission | undefined)[]>);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Key className="w-6 h-6" />
            Permission Management
          </h2>
          <p className="text-muted-foreground">Define granular permissions for resources and actions</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreateDialog}>
              <Plus className="w-4 h-4 mr-2" />
              Create Permission
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editingPermission ? 'Edit Permission' : 'Create New Permission'}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Permission Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Manage Users, View Reports"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="resource">Resource</Label>
                  <Select
                    value={formData.resource}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, resource: value as Resource }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select resource" />
                    </SelectTrigger>
                    <SelectContent>
                      {RESOURCES.map((resource) => (
                        <SelectItem key={resource} value={resource}>
                          {resource.charAt(0).toUpperCase() + resource.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="action">Action</Label>
                  <Select
                    value={formData.action}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, action: value as Action }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select action" />
                    </SelectTrigger>
                    <SelectContent>
                      {ACTIONS.map((action) => (
                        <SelectItem key={action} value={action}>
                          {action.charAt(0).toUpperCase() + action.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe what this permission allows"
                  rows={3}
                />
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
                  {editingPermission ? 'Update Permission' : 'Create Permission'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Permission Matrix View */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GridFour className="w-5 h-5" />
            Permission Matrix
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="font-semibold">Resource</TableHead>
                  {ACTIONS.map((action) => (
                    <TableHead key={action} className="text-center font-semibold">
                      {action.charAt(0).toUpperCase() + action.slice(1)}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {RESOURCES.map((resource) => (
                  <TableRow key={resource}>
                    <TableCell className="font-medium">
                      {resource.charAt(0).toUpperCase() + resource.slice(1)}
                    </TableCell>
                    {ACTIONS.map((action) => {
                      const permission = permissions.find(p => p.resource === resource && p.action === action);
                      return (
                        <TableCell key={action} className="text-center">
                          {permission ? (
                            <Badge variant="default" className="bg-green-100 text-green-800">
                              ✓
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-gray-400">
                              -
                            </Badge>
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Permissions List */}
      <Card>
        <CardHeader>
          <CardTitle>All Permissions</CardTitle>
        </CardHeader>
        <CardContent>
          {permissions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Key className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No permissions created yet</p>
              <p className="text-sm">Create your first permission to get started</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Resource</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {permissions.map((permission) => (
                  <TableRow key={permission.id}>
                    <TableCell className="font-medium">{permission.name}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {permission.resource}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {permission.action}
                      </Badge>
                    </TableCell>
                    <TableCell>{permission.description}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditDialog(permission)}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeletePermission(permission.id)}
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