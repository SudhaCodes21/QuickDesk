import React, { useState, useEffect } from 'react';
import { Plus, Filter, Search, RotateCcw } from 'lucide-react';
import Layout from '../components/Layout/Layout';
import TicketCard from '../components/Tickets/TicketCard';
import CreateTicketModal from '../components/Tickets/CreateTicketModal';
import { useAuth } from '../contexts/AuthContext';
import { Ticket, TicketFilters } from '../types';

import { api } from '../utils/api';
import { useLocation } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filters, setFilters] = useState<TicketFilters>({
    page: 1,
    limit: 10,
    sortBy: 'createdAt',
    sortOrder: 'desc'
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });

  useEffect(() => {
    fetchTickets();
  }, [filters, location.pathname]);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      let appliedFilters = { ...filters } as any;
      if (location.pathname === '/tickets') {
        // Show only tickets created by the current user
        appliedFilters.userId = user?.id;
      } else if (location.pathname === '/tickets/all') {
        // Show all tickets (no user filter)
        // No change needed
      }
      // Remove userId from filters if undefined to avoid API errors
      if (appliedFilters.userId === undefined) {
        delete appliedFilters.userId;
      }
      const response = await api.getTickets(appliedFilters);
      setTickets(response.tickets);
      setPagination(response.pagination);
    } catch (error) {
      console.error('Error fetching tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: any) => {
    setFilters({
      ...filters,
      [key]: value,
      page: 1 // Reset to first page when filtering
    });
  };

  const handleVote = async (ticketId: string, voteType: 'up' | 'down') => {
    try {
      await api.voteTicket(ticketId, voteType);
      fetchTickets(); // Refresh tickets to show updated votes
    } catch (error) {
      console.error('Error voting on ticket:', error);
    }
  };

  const clearFilters = () => {
    setFilters({
      page: 1,
      limit: 10,
      sortBy: 'createdAt',
      sortOrder: 'desc'
    });
  };

  const handlePageChange = (page: number) => {
    setFilters({ ...filters, page });
  };

  const getStats = () => {
    const openTickets = tickets.filter(t => t.status === 'open').length;
    const inProgressTickets = tickets.filter(t => t.status === 'in-progress').length;
    const resolvedTickets = tickets.filter(t => t.status === 'resolved').length;
    return { openTickets, inProgressTickets, resolvedTickets };
  };

  const stats = getStats();

  const getDashboardTitle = () => {
    switch (user?.role) {
      case 'admin':
        return 'Admin Dashboard';
      case 'agent':
        return 'Agent Dashboard';
      default:
        return 'My Dashboard';
    }
  };

  return (
    <Layout title={getDashboardTitle()} subtitle="Manage and track your support tickets">
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <div className="w-4 h-4 bg-blue-600 rounded-full"></div>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Open Tickets</p>
                <p className="text-2xl font-bold text-gray-900">{stats.openTickets}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <div className="w-4 h-4 bg-yellow-600 rounded-full"></div>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">In Progress</p>
                <p className="text-2xl font-bold text-gray-900">{stats.inProgressTickets}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <div className="w-4 h-4 bg-green-600 rounded-full"></div>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Resolved</p>
                <p className="text-2xl font-bold text-gray-900">{stats.resolvedTickets}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Ticket Status Bar Graph */}
        {location.pathname === '/analytics' && (
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mt-6">
            <h3 className="text-lg font-semibold mb-4">Ticket Status Overview</h3>
            <div className="flex items-end space-x-6 h-40">
              <div className="flex flex-col items-center">
                <div
                  className="w-12 rounded-t"
                  style={{ height: `${(stats.resolvedTickets / (stats.openTickets + stats.inProgressTickets + stats.resolvedTickets + 1)) * 100}%`, backgroundColor: 'green' }}
                  title={`${stats.resolvedTickets} Resolved`}
                ></div>
                <span className="mt-2 text-sm font-medium text-gray-700">Resolved</span>
              </div>
              <div className="flex flex-col items-center">
                <div
                  className="w-12 rounded-t"
                  style={{ height: `${(stats.inProgressTickets / (stats.openTickets + stats.inProgressTickets + stats.resolvedTickets + 1)) * 100}%`, backgroundColor: 'orange' }}
                  title={`${stats.inProgressTickets} In Progress`}
                ></div>
                <span className="mt-2 text-sm font-medium text-gray-700">In Progress</span>
              </div>
              <div className="flex flex-col items-center">
                <div
                  className="w-12 rounded-t"
                  style={{ height: `${(stats.openTickets / (stats.openTickets + stats.inProgressTickets + stats.resolvedTickets + 1)) * 100}%`, backgroundColor: 'blue' }}
                  title={`${stats.openTickets} Open`}
                ></div>
                <span className="mt-2 text-sm font-medium text-gray-700">Open</span>
              </div>
            </div>
          </div>
        )}

        {/* Actions Bar */}
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search tickets..."
                  value={filters.search || ''}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full md:w-64"
                />
              </div>

              {/* Filters */}
              <div className="flex space-x-2">
                <select
                  value={filters.status || ''}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Status</option>
                  <option value="open">Open</option>
                  <option value="in-progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>

                <button
                  onClick={clearFilters}
                  className="px-3 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                  title="Clear filters"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

        {/* Create Ticket Button */}
        {user?.role === 'user' && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>New Ticket</span>
          </button>
        )}
          </div>
        </div>

        {/* Tickets List */}
        <div className="space-y-4">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : tickets.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">No tickets found</p>
            </div>
          ) : (
            tickets.map(ticket => (
              <TicketCard
                key={ticket.id}
                ticket={ticket}
                onClick={() => window.open(`/tickets/${ticket.id}`, '_blank')}
                onVote={user?.role === 'user' ? handleVote : undefined}
                currentUserId={user?.id}
              />
            ))
          )}
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex justify-center space-x-2">
            {Array.from({ length: pagination.pages }).map((_, index) => (
              <button
                key={index}
                onClick={() => handlePageChange(index + 1)}
                className={`px-3 py-2 rounded-lg ${
                  pagination.page === index + 1
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Create Ticket Modal */}
      <CreateTicketModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={fetchTickets}
      />
    </Layout>
  );
};

export default Dashboard;
