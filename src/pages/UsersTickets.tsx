import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout/Layout';
import { User, Ticket } from '../types';
import { api } from '../utils/api';

const UsersTickets: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsersWithTickets();
  }, []);

  const fetchUsersWithTickets = async () => {
    try {
      setLoading(true);
      
      // Fetch all tickets to identify users who created tickets
      const ticketsResponse = await api.getTickets({ limit: 1000 });
      const tickets = ticketsResponse.tickets;
      
      // Extract unique user IDs from ticket creators
      const userIds = Array.from(new Set(tickets.map(ticket => ticket.userId)));
      
      // Fetch all users
      const allUsers = await api.getUsers();
      
      // Filter to only users who created tickets
      const usersWithTickets = allUsers.filter(u => userIds.includes(u.id));
      
      setUsers(usersWithTickets);
    } catch (error) {
      console.error('Error fetching users with tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Users" subtitle="Users who created tickets">
      <div className="bg-white shadow rounded-lg overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">No users found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                            <span className="text-gray-600 font-medium">
                              {user.firstName?.charAt(0)}
                              {user.lastName?.charAt(0)}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {user.firstName} {user.lastName}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{user.email}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default UsersTickets;
