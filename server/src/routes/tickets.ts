import express from 'express';
import multer from 'multer';
import path from 'path';
import { db } from '../database';
import { authenticateToken, requireRole } from '../middleware/auth';
import { AuthRequest, Ticket } from '../types';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

// Get tickets with filters and pagination
router.get('/', authenticateToken, (req: AuthRequest, res) => {
  try {
    const { 
      status, 
      category, 
      priority, 
      search, 
      sortBy = 'createdAt', 
      sortOrder = 'desc',
      page = '1',
      limit = '10'
    } = req.query;

    let tickets = db.getTickets();

    // Filter by user role
    if (req.user!.role === 'user') {
      tickets = db.getTicketsByUserId(req.user!.id);
    }

    // Apply filters
    if (status) {
      tickets = tickets.filter(ticket => ticket.status === status);
    }

    if (category) {
      tickets = tickets.filter(ticket => ticket.category === category);
    }

    if (priority) {
      tickets = tickets.filter(ticket => ticket.priority === priority);
    }

    if (search) {
      const searchTerm = (search as string).toLowerCase();
      tickets = tickets.filter(ticket => 
        ticket.subject.toLowerCase().includes(searchTerm) ||
        ticket.description.toLowerCase().includes(searchTerm)
      );
    }

    // Exclude tickets created by a specific user if excludeUserId is provided
    if (req.query.excludeUserId) {
      const excludeUserId = req.query.excludeUserId as string;
      tickets = tickets.filter(ticket => ticket.userId !== excludeUserId);
    }

    // Sort tickets
    tickets.sort((a, b) => {
      const aValue = a[sortBy as keyof Ticket];
      const bValue = b[sortBy as keyof Ticket];

      if (aValue === undefined || bValue === undefined) {
        return 0;
      }
      
      if (sortOrder === 'desc') {
        return aValue > bValue ? -1 : 1;
      } else {
        return aValue < bValue ? -1 : 1;
      }
    });

    // Pagination
    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const startIndex = (pageNum - 1) * limitNum;
    const endIndex = startIndex + limitNum;

    const paginatedTickets = tickets.slice(startIndex, endIndex);

    // Add user and category details
    const enrichedTickets = paginatedTickets.map(ticket => {
      const user = db.getUserById(ticket.userId);
      const categoryData = db.getCategoryById(ticket.category);
      const assignedUser = ticket.assignedTo ? db.getUserById(ticket.assignedTo) : null;

      return {
        ...ticket,
        user: user ? { 
          id: user.id, 
          firstName: user.firstName, 
          lastName: user.lastName, 
          email: user.email 
        } : null,
        categoryData,
        assignedUser: assignedUser ? {
          id: assignedUser.id,
          firstName: assignedUser.firstName,
          lastName: assignedUser.lastName,
          email: assignedUser.email
        } : null
      };
    });

    res.json({
      tickets: enrichedTickets,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: tickets.length,
        pages: Math.ceil(tickets.length / limitNum)
      }
    });
  } catch (error) {
    console.error('Get tickets error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get specific ticket by ID
router.get('/:id', authenticateToken, (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const ticket = db.getTicketById(id);

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    // Check permissions
    if (req.user!.role === 'user' && ticket.userId !== req.user!.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Get ticket details
    const user = db.getUserById(ticket.userId);
    const categoryData = db.getCategoryById(ticket.category);
    const assignedUser = ticket.assignedTo ? db.getUserById(ticket.assignedTo) : null;
    const comments = db.getCommentsByTicketId(id);

    // Enrich comments with user data
    const enrichedComments = comments.map(comment => {
      const commentUser = db.getUserById(comment.userId);
      return {
        ...comment,
        user: commentUser ? {
          id: commentUser.id,
          firstName: commentUser.firstName,
          lastName: commentUser.lastName,
          email: commentUser.email,
          role: commentUser.role
        } : null
      };
    });

    const enrichedTicket = {
      ...ticket,
      user: user ? { 
        id: user.id, 
        firstName: user.firstName, 
        lastName: user.lastName, 
        email: user.email 
      } : null,
      categoryData,
      assignedUser: assignedUser ? {
        id: assignedUser.id,
        firstName: assignedUser.firstName,
        lastName: assignedUser.lastName,
        email: assignedUser.email
      } : null,
      comments: enrichedComments
    };

    res.json(enrichedTicket);
  } catch (error) {
    console.error('Get ticket error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new ticket
router.post('/', authenticateToken, upload.array('attachments', 5), (req: AuthRequest, res) => {
  try {
    const { subject, description, category, priority = 'medium' } = req.body;

    if (!subject || !description || !category) {
      return res.status(400).json({ error: 'Subject, description, and category are required' });
    }

    const attachments = req.files ? (req.files as Express.Multer.File[]).map(file => file.filename) : [];

    const newTicket = db.createTicket({
      subject,
      description,
      category,
      priority: priority as 'low' | 'medium' | 'high' | 'urgent',
      status: 'open',
      userId: req.user!.id,
      attachments,
      votes: {
        upvotes: [],
        downvotes: []
      }
    });

    console.log(`📧 Email notification: New ticket created - ${newTicket.subject}`);

    res.status(201).json(newTicket);
  } catch (error) {
    console.error('Create ticket error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update ticket status (agents and admins only)
router.put('/:id/status', authenticateToken, requireRole(['agent', 'admin']), (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['open', 'in-progress', 'resolved', 'closed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    // Get the current ticket to check if status is actually changing
    const currentTicket = db.getTicketById(id);
    if (!currentTicket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    // Only proceed if status is actually changing
    if (currentTicket.status === status) {
      return res.json(currentTicket);
    }

    const updatedTicket = db.updateTicket(id, { status });
    if (!updatedTicket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    // Create notification for the ticket creator
    const ticketCreator = db.getUserById(updatedTicket.userId);
    if (ticketCreator) {
      const statusLabels: Record<string, string> = {
        'open': 'Open',
        'in-progress': 'In Progress',
        'resolved': 'Resolved',
        'closed': 'Closed'
      };

      db.createNotification({
        userId: ticketCreator.id,
        message: `Ticket "${updatedTicket.subject}" status changed to ${statusLabels[status]}`,
        read: false,
        ticketId: updatedTicket.id
      });

      // Log email notification (in a real app, you would send an actual email)
      console.log(`📧 Email notification: Ticket status updated to ${status} - ${updatedTicket.subject} for user ${ticketCreator.email}`);
    }

    res.json(updatedTicket);
  } catch (error) {
    console.error('Update ticket status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Assign ticket (agents and admins only)
router.put('/:id/assign', authenticateToken, requireRole(['agent', 'admin']), (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { assignedTo } = req.body;

    const updatedTicket = db.updateTicket(id, { assignedTo });
    if (!updatedTicket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    console.log(`📧 Email notification: Ticket assigned - ${updatedTicket.subject}`);

    res.json(updatedTicket);
  } catch (error) {
    console.error('Assign ticket error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Vote on ticket
router.post('/:id/vote', authenticateToken, (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { voteType } = req.body; // 'up' or 'down'
    const userId = req.user!.id;

    const ticket = db.getTicketById(id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    const votes = { ...ticket.votes };

    // Remove previous votes by this user
    votes.upvotes = votes.upvotes.filter(id => id !== userId);
    votes.downvotes = votes.downvotes.filter(id => id !== userId);

    // Add new vote
    if (voteType === 'up') {
      votes.upvotes.push(userId);
    } else if (voteType === 'down') {
      votes.downvotes.push(userId);
    }

    const updatedTicket = db.updateTicket(id, { votes });
    res.json(updatedTicket);
  } catch (error) {
    console.error('Vote ticket error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add comment to ticket
router.post('/:id/comments', authenticateToken, (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { content, isInternal = false } = req.body;

    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }

    const ticket = db.getTicketById(id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    // Check permissions
    if (req.user!.role === 'user' && ticket.userId !== req.user!.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const newComment = db.createComment({
      ticketId: id,
      userId: req.user!.id,
      content,
      isInternal: isInternal && req.user!.role !== 'user'
    });

    console.log(`📧 Email notification: New comment added to ticket - ${ticket.subject}`);

    const user = db.getUserById(newComment.userId);
    const enrichedComment = {
      ...newComment,
      user: user ? {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role
      } : null
    };

    res.status(201).json(enrichedComment);
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update ticket details (user can update their own tickets)
router.put('/:id', authenticateToken, (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { subject, description, category, priority } = req.body;

    const ticket = db.getTicketById(id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    // Only ticket owner or admin/agent can update
    if (req.user!.role === 'user' && ticket.userId !== req.user!.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const updates: Partial<Ticket> = {};
    if (subject) updates.subject = subject;
    if (description) updates.description = description;
    if (category) updates.category = category;
    if (priority) updates.priority = priority;

    const updatedTicket = db.updateTicket(id, updates);
    if (!updatedTicket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    res.json(updatedTicket);
  } catch (error) {
    console.error('Update ticket error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete ticket (user can delete their own tickets)
router.delete('/:id', authenticateToken, (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const ticket = db.getTicketById(id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    // Only ticket owner or admin/agent can delete
    if (req.user!.role === 'user' && ticket.userId !== req.user!.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const success = db.deleteTicket(id);
    if (!success) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    res.json({ message: 'Ticket deleted successfully' });
  } catch (error) {
    console.error('Delete ticket error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;