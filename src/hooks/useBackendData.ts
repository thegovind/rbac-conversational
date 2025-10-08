import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '@/lib/api-client';
import { Role, User, Permission } from '@/lib/types';

export function useRoles() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchRoles = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiClient.getRoles();
      setRoles(data.map(role => ({
        ...role,
        createdAt: new Date(role.createdAt),
        updatedAt: new Date(role.updatedAt),
      })));
      setError(null);
    } catch (err) {
      setError(err as Error);
      console.error('Error fetching roles:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  const createRole = useCallback(async (roleData: Omit<Role, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newRole = await apiClient.createRole(roleData);
    await fetchRoles();
    return newRole;
  }, [fetchRoles]);

  const updateRole = useCallback(async (id: string, updates: Partial<Role>) => {
    const updated = await apiClient.updateRole(id, updates);
    await fetchRoles();
    return updated;
  }, [fetchRoles]);

  const deleteRole = useCallback(async (id: string) => {
    await apiClient.deleteRole(id);
    await fetchRoles();
  }, [fetchRoles]);

  return {
    roles,
    loading,
    error,
    createRole,
    updateRole,
    deleteRole,
    refetch: fetchRoles,
  };
}

export function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiClient.getUsers();
      setUsers(data.map(user => ({
        ...user,
        createdAt: new Date(user.createdAt),
        lastLogin: user.lastLogin ? new Date(user.lastLogin) : undefined,
      })));
      setError(null);
    } catch (err) {
      setError(err as Error);
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const createUser = useCallback(async (userData: Omit<User, 'id' | 'createdAt'>) => {
    const newUser = await apiClient.createUser(userData);
    await fetchUsers();
    return newUser;
  }, [fetchUsers]);

  const updateUser = useCallback(async (id: string, updates: Partial<User>) => {
    const updated = await apiClient.updateUser(id, updates);
    await fetchUsers();
    return updated;
  }, [fetchUsers]);

  const deleteUser = useCallback(async (id: string) => {
    await apiClient.deleteUser(id);
    await fetchUsers();
  }, [fetchUsers]);

  return {
    users,
    loading,
    error,
    createUser,
    updateUser,
    deleteUser,
    refetch: fetchUsers,
  };
}

export function usePermissions() {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchPermissions = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiClient.getPermissions();
      setPermissions(data);
      setError(null);
    } catch (err) {
      setError(err as Error);
      console.error('Error fetching permissions:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPermissions();
  }, [fetchPermissions]);

  const createPermission = useCallback(async (permissionData: Omit<Permission, 'id'>) => {
    const newPermission = await apiClient.createPermission(permissionData);
    await fetchPermissions();
    return newPermission;
  }, [fetchPermissions]);

  const updatePermission = useCallback(async (id: string, updates: Partial<Permission>) => {
    const updated = await apiClient.updatePermission(id, updates);
    await fetchPermissions();
    return updated;
  }, [fetchPermissions]);

  const deletePermission = useCallback(async (id: string) => {
    await apiClient.deletePermission(id);
    await fetchPermissions();
  }, [fetchPermissions]);

  return {
    permissions,
    loading,
    error,
    createPermission,
    updatePermission,
    deletePermission,
    refetch: fetchPermissions,
  };
}
