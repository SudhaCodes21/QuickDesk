import express from 'express';
import { db } from '../database';
import { authenticateToken, requireRole } from '../middleware/auth';
import { AuthRequest } from '../types';

const router = express.Router();

// Get all categories
router.get('/', authenticateToken, (req: AuthRequest, res) => {
  try {
    const categories = db.getCategories();
    res.json(categories);
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create category (admin only)
router.post('/', authenticateToken, requireRole(['admin']), (req: AuthRequest, res) => {
  try {
    const { name, description, color } = req.body;

    if (!name || !description) {
      return res.status(400).json({ error: 'Name and description are required' });
    }

    const newCategory = db.createCategory({
      name,
      description,
      color: color || '#3B82F6'
    });

    res.status(201).json(newCategory);
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update category (admin only)
router.put('/:id', authenticateToken, requireRole(['admin']), (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { name, description, color } = req.body;

    const updatedCategory = db.updateCategory(id, {
      name,
      description,
      color
    });

    if (!updatedCategory) {
      return res.status(404).json({ error: 'Category not found' });
    }

    res.json(updatedCategory);
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete category (admin only)
router.delete('/:id', authenticateToken, requireRole(['admin']), (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const deleted = db.deleteCategory(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Category not found' });
    }

    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;