import { Router } from 'express';
import { storageService } from '../services/storage.service.js';

const router = Router();

// Get system statistics
router.get('/', async (req, res) => {
  try {
    const policy = await storageService.getPolicy();
    
    const stats = {
      totalRoles: policy.roles.length,
      totalUsers: policy.users.length,
      totalPermissions: policy.permissions.length,
      activeUsers: policy.users.filter(u => u.isActive).length,
      rolesBreakdown: policy.roles.map(role => ({
        id: role.id,
        name: role.name,
        permissionCount: role.permissions.length,
        userCount: policy.users.filter(u => u.roles.includes(role.id)).length,
      })),
      recentActivity: {
        recentlyCreatedRoles: policy.roles
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
          .slice(0, 5)
          .map(r => ({ id: r.id, name: r.name, createdAt: r.createdAt })),
        recentlyCreatedUsers: policy.users
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
          .slice(0, 5)
          .map(u => ({ id: u.id, username: u.username, createdAt: u.createdAt })),
      },
    };

    res.json(stats);
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

export default router;
