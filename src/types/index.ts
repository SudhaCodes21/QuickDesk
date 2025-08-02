export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'user' | 'agent' | 'admin';
  createdAt: string;
  updatedAt: string;
  avatar?: string;
  notificationPreferences: {
    email: boolean;
    push: boolean;
  };
}

export interface Category {
  id: string;
  name: string;
  description: string;
  color: string;
  createdAt: string;
}

export interface Ticket {
  id: string;
  subject: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  userId: string;
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
  attachments: string[];
  votes: {
    upvotes: string[];
    downvotes: string[];
  };
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  categoryData?: Category;
  assignedUser?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  comments?: Comment[];
}

export interface Comment {
  id: string;
  ticketId: string;
  userId: string;
  content: string;
  createdAt: string;
  isInternal: boolean;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
  };
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: 'user' | 'agent' | 'admin';
}

export interface TicketFilters {
  status?: string;
  category?: string;
  priority?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
  excludeUserId?: string;
}
