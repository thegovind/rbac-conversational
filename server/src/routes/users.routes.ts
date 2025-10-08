import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { storageService } from '../services/storage.service.js';
import { User } from '../models/types.js';

const router = Router();

// Get all users
router.get('/', async (req, res) => {
  try {
    const users = await storageService.getUsers();
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get user by ID
router.get('/:id', async (req, res) => {
  try {
    const user = await storageService.getUserById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Create new user
router.post('/', async (req, res) => {
  try {
    const { username, email, roles, directPermissions, isActive } = req.body;

    if (!username || !email) {
      return res.status(400).json({ error: 'Username and email are required' });
    }

    const newUser: User = {
      id: uuidv4(),
      username,
      email,
      roles: roles || [],
      directPermissions: directPermissions || [],
      isActive: isActive !== undefined ? isActive : true,
      createdAt: new Date(),
    };

    const user = await storageService.createUser(newUser);
    res.status(201).json(user);
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// Update user
router.put('/:id', async (req, res) => {
  try {
    const { username, email, roles, directPermissions, isActive, lastLogin } = req.body;
    const updates: Partial<User> = {};

    if (username !== undefined) updates.username = username;
    if (email !== undefined) updates.email = email;
    if (roles !== undefined) updates.roles = roles;
    if (directPermissions !== undefined) updates.directPermissions = directPermissions;
    if (isActive !== undefined) updates.isActive = isActive;
    if (lastLogin !== undefined) updates.lastLogin = new Date(lastLogin);

    const user = await storageService.updateUser(req.params.id, updates);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// Delete user
router.delete('/:id', async (req, res) => {
  try {
    const success = await storageService.deleteUser(req.params.id);
    if (!success) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

export default router;
