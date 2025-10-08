import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { storageService } from '../services/storage.service.js';
import { Permission } from '../models/types.js';

const router = Router();

// Get all permissions
router.get('/', async (req, res) => {
  try {
    const permissions = await storageService.getPermissions();
    res.json(permissions);
  } catch (error) {
    console.error('Error fetching permissions:', error);
    res.status(500).json({ error: 'Failed to fetch permissions' });
  }
});

// Get permission by ID
router.get('/:id', async (req, res) => {
  try {
    const permission = await storageService.getPermissionById(req.params.id);
    if (!permission) {
      return res.status(404).json({ error: 'Permission not found' });
    }
    res.json(permission);
  } catch (error) {
    console.error('Error fetching permission:', error);
    res.status(500).json({ error: 'Failed to fetch permission' });
  }
});

// Create new permission
router.post('/', async (req, res) => {
  try {
    const { name, resource, action, description } = req.body;

    if (!name || !resource || !action || !description) {
      return res.status(400).json({ 
        error: 'Name, resource, action, and description are required' 
      });
    }

    const newPermission: Permission = {
      id: uuidv4(),
      name,
      resource,
      action,
      description,
    };

    const permission = await storageService.createPermission(newPermission);
    res.status(201).json(permission);
  } catch (error) {
    console.error('Error creating permission:', error);
    res.status(500).json({ error: 'Failed to create permission' });
  }
});

// Update permission
router.put('/:id', async (req, res) => {
  try {
    const { name, resource, action, description } = req.body;
    const updates: Partial<Permission> = {};

    if (name !== undefined) updates.name = name;
    if (resource !== undefined) updates.resource = resource;
    if (action !== undefined) updates.action = action;
    if (description !== undefined) updates.description = description;

    const permission = await storageService.updatePermission(req.params.id, updates);
    if (!permission) {
      return res.status(404).json({ error: 'Permission not found' });
    }

    res.json(permission);
  } catch (error) {
    console.error('Error updating permission:', error);
    res.status(500).json({ error: 'Failed to update permission' });
  }
});

// Delete permission
router.delete('/:id', async (req, res) => {
  try {
    const success = await storageService.deletePermission(req.params.id);
    if (!success) {
      return res.status(404).json({ error: 'Permission not found' });
    }
    res.json({ message: 'Permission deleted successfully' });
  } catch (error) {
    console.error('Error deleting permission:', error);
    res.status(500).json({ error: 'Failed to delete permission' });
  }
});

export default router;
