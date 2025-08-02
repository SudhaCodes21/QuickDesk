import express from 'express';
import { db } from '../database';
import { authenticateToken } from '../middleware/auth';
import { AuthRequest, Notification } from '../types';

const router = express.Router();

// Get notifications for current user
router.get('/', authenticateToken, (req: AuthRequest, res) => {
  try {
    const notifications = db.getNotificationsByUserId(req.user!.id);
    res.json(notifications);
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Mark notification as read
router.put('/:id/read', authenticateToken, (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const notification = db.markNotificationAsRead(id);
    
    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }
    
    res.json(notification);
  } catch (error) {
    console.error('Mark notification as read error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete notification
router.delete('/:id', authenticateToken, (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const success = db.deleteNotification(id);
    
    if (!success) {
      return res.status(404).json({ error: 'Notification not found' });
    }
    
    res.json({ message: 'Notification deleted successfully' });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
