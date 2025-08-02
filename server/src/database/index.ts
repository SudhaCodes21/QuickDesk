import fs from 'fs';
import path from 'path';
import { User, Category, Ticket, Comment, Notification } from '../types';

const DB_PATH = path.join(__dirname, '../../data');

// Ensure data directory exists
if (!fs.existsSync(DB_PATH)) {
  fs.mkdirSync(DB_PATH, { recursive: true });
}

class Database {
  private users: User[] = [];
  private categories: Category[] = [];
  private tickets: Ticket[] = [];
  private comments: Comment[] = [];
  private notifications: Notification[] = [];

  constructor() {
    this.loadData();
    this.initializeDefaultData();
  }

  private loadData() {
    try {
      const usersPath = path.join(DB_PATH, 'users.json');
      const categoriesPath = path.join(DB_PATH, 'categories.json');
      const ticketsPath = path.join(DB_PATH, 'tickets.json');
      const commentsPath = path.join(DB_PATH, 'comments.json');
      const notificationsPath = path.join(DB_PATH, 'notifications.json');

      if (fs.existsSync(usersPath)) {
        this.users = JSON.parse(fs.readFileSync(usersPath, 'utf8'));
      }
      if (fs.existsSync(categoriesPath)) {
        this.categories = JSON.parse(fs.readFileSync(categoriesPath, 'utf8'));
      }
      if (fs.existsSync(ticketsPath)) {
        this.tickets = JSON.parse(fs.readFileSync(ticketsPath, 'utf8'));
      }
      if (fs.existsSync(commentsPath)) {
        this.comments = JSON.parse(fs.readFileSync(commentsPath, 'utf8'));
      }
      if (fs.existsSync(notificationsPath)) {
        this.notifications = JSON.parse(fs.readFileSync(notificationsPath, 'utf8'));
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  }

  private saveData() {
    try {
      fs.writeFileSync(path.join(DB_PATH, 'users.json'), JSON.stringify(this.users, null, 2));
      fs.writeFileSync(path.join(DB_PATH, 'categories.json'), JSON.stringify(this.categories, null, 2));
      fs.writeFileSync(path.join(DB_PATH, 'tickets.json'), JSON.stringify(this.tickets, null, 2));
      fs.writeFileSync(path.join(DB_PATH, 'comments.json'), JSON.stringify(this.comments, null, 2));
      fs.writeFileSync(path.join(DB_PATH, 'notifications.json'), JSON.stringify(this.notifications, null, 2));
    } catch (error) {
      console.error('Error saving data:', error);
    }
  }

  private initializeDefaultData() {
    if (this.categories.length === 0) {
      this.categories = [
        {
          id: '1',
          name: 'Technical Support',
          description: 'Technical issues and troubleshooting',
          color: '#3B82F6',
          createdAt: new Date()
        },
        {
          id: '2',
          name: 'Account Issues',
          description: 'Account-related problems and questions',
          color: '#10B981',
          createdAt: new Date()
        },
        {
          id: '3',
          name: 'Billing',
          description: 'Billing and payment inquiries',
          color: '#F59E0B',
          createdAt: new Date()
        },
        {
          id: '4',
          name: 'Feature Request',
          description: 'Suggestions for new features',
          color: '#8B5CF6',
          createdAt: new Date()
        }
      ];
      this.saveData();
    }
  }

  // User methods
  getUsers(): User[] {
    return this.users;
  }

  getUserById(id: string): User | undefined {
    return this.users.find(user => user.id === id);
  }

  getUserByEmail(email: string): User | undefined {
    return this.users.find(user => user.email === email);
  }

  createUser(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): User {
    const newUser: User = {
      ...user,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.users.push(newUser);
    this.saveData();
    return newUser;
  }

  updateUser(id: string, updates: Partial<User>): User | null {
    const userIndex = this.users.findIndex(user => user.id === id);
    if (userIndex === -1) return null;

    this.users[userIndex] = { ...this.users[userIndex], ...updates, updatedAt: new Date() };
    this.saveData();
    return this.users[userIndex];
  }

  deleteUser(id: string): boolean {
    const userIndex = this.users.findIndex(user => user.id === id);
    if (userIndex === -1) return false;

    this.users.splice(userIndex, 1);
    this.saveData();
    return true;
  }

  // Category methods
  getCategories(): Category[] {
    return this.categories;
  }

  getCategoryById(id: string): Category | undefined {
    return this.categories.find(category => category.id === id);
  }

  createCategory(category: Omit<Category, 'id' | 'createdAt'>): Category {
    const newCategory: Category = {
      ...category,
      id: Date.now().toString(),
      createdAt: new Date()
    };
    this.categories.push(newCategory);
    this.saveData();
    return newCategory;
  }

  updateCategory(id: string, updates: Partial<Category>): Category | null {
    const categoryIndex = this.categories.findIndex(category => category.id === id);
    if (categoryIndex === -1) return null;

    this.categories[categoryIndex] = { ...this.categories[categoryIndex], ...updates };
    this.saveData();
    return this.categories[categoryIndex];
  }

  deleteCategory(id: string): boolean {
    const categoryIndex = this.categories.findIndex(category => category.id === id);
    if (categoryIndex === -1) return false;

    this.categories.splice(categoryIndex, 1);
    this.saveData();
    return true;
  }

  // Ticket methods
  getTickets(): Ticket[] {
    return this.tickets;
  }

  getTicketById(id: string): Ticket | undefined {
    return this.tickets.find(ticket => ticket.id === id);
  }

  getTicketsByUserId(userId: string): Ticket[] {
    return this.tickets.filter(ticket => ticket.userId === userId);
  }

  getTicketsByAssignee(assigneeId: string): Ticket[] {
    return this.tickets.filter(ticket => ticket.assignedTo === assigneeId);
  }

  createTicket(ticket: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt'>): Ticket {
    const newTicket: Ticket = {
      ...ticket,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.tickets.push(newTicket);
    this.saveData();
    return newTicket;
  }

  updateTicket(id: string, updates: Partial<Ticket>): Ticket | null {
    const ticketIndex = this.tickets.findIndex(ticket => ticket.id === id);
    if (ticketIndex === -1) return null;

    this.tickets[ticketIndex] = { ...this.tickets[ticketIndex], ...updates, updatedAt: new Date() };
    this.saveData();
    return this.tickets[ticketIndex];
  }

  deleteTicket(id: string): boolean {
    const ticketIndex = this.tickets.findIndex(ticket => ticket.id === id);
    if (ticketIndex === -1) return false;

    this.tickets.splice(ticketIndex, 1);
    this.saveData();
    return true;
  }

  // Comment methods
  getComments(): Comment[] {
    return this.comments;
  }

  getCommentsByTicketId(ticketId: string): Comment[] {
    return this.comments.filter(comment => comment.ticketId === ticketId);
  }

  createComment(comment: Omit<Comment, 'id' | 'createdAt'>): Comment {
    const newComment: Comment = {
      ...comment,
      id: Date.now().toString(),
      createdAt: new Date()
    };
    this.comments.push(newComment);
    this.saveData();
    return newComment;
  }

  deleteComment(id: string): boolean {
    const commentIndex = this.comments.findIndex(comment => comment.id === id);
    if (commentIndex === -1) return false;

    this.comments.splice(commentIndex, 1);
    this.saveData();
    return true;
  }

  // Notification methods
  getNotifications(): Notification[] {
    return this.notifications;
  }

  getNotificationsByUserId(userId: string): Notification[] {
    return this.notifications.filter(notification => notification.userId === userId);
  }

  createNotification(notification: Omit<Notification, 'id' | 'createdAt'>): Notification {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      createdAt: new Date()
    };
    this.notifications.push(newNotification);
    this.saveData();
    return newNotification;
  }

  markNotificationAsRead(id: string): Notification | null {
    const notificationIndex = this.notifications.findIndex(notification => notification.id === id);
    if (notificationIndex === -1) return null;

    this.notifications[notificationIndex].read = true;
    this.saveData();
    return this.notifications[notificationIndex];
  }

  deleteNotification(id: string): boolean {
    const notificationIndex = this.notifications.findIndex(notification => notification.id === id);
    if (notificationIndex === -1) return false;

    this.notifications.splice(notificationIndex, 1);
    this.saveData();
    return true;
  }
}

export const db = new Database();
