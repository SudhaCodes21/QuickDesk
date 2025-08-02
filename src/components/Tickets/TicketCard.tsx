import React from 'react';
import { Clock, User, ArrowUp, ArrowDown, MessageCircle } from 'lucide-react';
import { Ticket } from '../../types';

interface TicketCardProps {
  ticket: Ticket;
  onClick: () => void;
  onVote?: (ticketId: string, voteType: 'up' | 'down') => void;
  currentUserId?: string;
}

const TicketCard: React.FC<TicketCardProps> = ({ ticket, onClick, onVote, currentUserId }) => {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'in-progress': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'resolved': return 'bg-green-100 text-green-800 border-green-200';
      case 'closed': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const handleVote = (e: React.MouseEvent, voteType: 'up' | 'down') => {
    e.stopPropagation();
    if (onVote) {
      onVote(ticket.id, voteType);
    }
  };

  const hasUserVoted = (voteType: 'up' | 'down') => {
    if (!currentUserId) return false;
    return voteType === 'up' 
      ? ticket.votes.upvotes.includes(currentUserId)
      : ticket.votes.downvotes.includes(currentUserId);
  };

  const upvotes = ticket.votes.upvotes.length;
  const downvotes = ticket.votes.downvotes.length;

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200 cursor-pointer"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
            {ticket.subject}
          </h3>
          <p className="text-gray-600 text-sm line-clamp-2">
            {ticket.description}
          </p>
        </div>
        
        {/* Voting */}
        {onVote && (
          <div className="flex flex-col items-center space-y-1 ml-4">
            <button
              onClick={(e) => handleVote(e, 'up')}
              className={`p-1 rounded transition-colors ${
                hasUserVoted('up') 
                  ? 'text-green-600 bg-green-50' 
                  : 'text-gray-400 hover:text-green-600 hover:bg-green-50'
              }`}
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <span className="text-xs font-medium text-gray-600">
              {upvotes - downvotes}
            </span>
            <button
              onClick={(e) => handleVote(e, 'down')}
              className={`p-1 rounded transition-colors ${
                hasUserVoted('down') 
                  ? 'text-red-600 bg-red-50' 
                  : 'text-gray-400 hover:text-red-600 hover:bg-red-50'
              }`}
            >
              <ArrowDown className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Tags */}
      <div className="flex items-center space-x-2 mb-4">
        <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getPriorityColor(ticket.priority)}`}>
          {ticket.priority.toUpperCase()}
        </span>
        <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(ticket.status)}`}>
          {ticket.status.replace('-', ' ').toUpperCase()}
        </span>
        {ticket.categoryData && (
          <span 
            className="px-2 py-1 text-xs font-medium rounded-full text-white"
            style={{ backgroundColor: ticket.categoryData.color }}
          >
            {ticket.categoryData.name}
          </span>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-sm text-gray-500">
        <div className="flex items-center space-x-4">
          {ticket.user && (
            <div className="flex items-center space-x-1">
              <User className="w-4 h-4" />
              <span>{ticket.user.firstName} {ticket.user.lastName}</span>
            </div>
          )}
          <div className="flex items-center space-x-1">
            <Clock className="w-4 h-4" />
            <span>{formatDate(ticket.createdAt)}</span>
          </div>
        </div>
        
        {ticket.comments && (
          <div className="flex items-center space-x-1">
            <MessageCircle className="w-4 h-4" />
            <span>{ticket.comments.length}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default TicketCard;