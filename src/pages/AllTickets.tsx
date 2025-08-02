import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout/Layout';
import TicketCard from '../components/Tickets/TicketCard';
import { useAuth } from '../contexts/AuthContext';
import { Ticket, TicketFilters } from '../types';
import { api } from '../utils/api';

const AllTickets: React.FC = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<TicketFilters>({
    page: 1,
    limit: 10,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  useEffect(() => {
    fetchAllTickets();
  }, [filters]);

  const fetchAllTickets = async () => {
    try {
      setLoading(true);
      const appliedFilters = { ...filters };
      // Exclude tickets created by current user
      if (user?.id) {
        appliedFilters.excludeUserId = user.id;
      }
      const response = await api.getTickets(appliedFilters);
      setTickets(response.tickets);
      setPagination(response.pagination);
    } catch (error) {
      console.error('Error fetching all tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (page: number) => {
    setFilters({ ...filters, page });
  };

  return (
    <Layout title="All Tickets" subtitle="View tickets created by other users">
      <div className="space-y-4 bg-gray-50 p-6 rounded-lg shadow-inner border border-gray-300">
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
              currentUserId={user?.id}
            />
          ))
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex justify-center space-x-2">
            {Array.from({ length: pagination.pages }).map((_, index) => (
              <button
                key={index}
                onClick={() => handlePageChange(index + 1)}
                className={`px-3 py-2 rounded-lg ${
                  pagination.page === index + 1
                    ? 'bg-green-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default AllTickets;
