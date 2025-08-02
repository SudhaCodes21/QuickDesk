import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import { api } from '../utils/api';
import { Ticket } from '../types';
import { useAuth } from '../contexts/AuthContext';

const TicketDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<string>('');
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    category: '',
    priority: 'medium',
  });

  useEffect(() => {
    if (id) {
      fetchTicket(id);
    }
  }, [id]);

  const fetchTicket = async (ticketId: string) => {
    try {
      setLoading(true);
      const data = await api.getTicket(ticketId);
      setTicket(data);
      setStatus(data.status);
      setFormData({
        subject: data.subject,
        description: data.description,
        category: data.category,
        priority: data.priority,
      });
    } catch (error) {
      console.error('Error fetching ticket:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!ticket) return;
    try {
      await api.updateTicketStatus(ticket.id, newStatus);
      setStatus(newStatus);
      alert('Ticket status updated successfully');
    } catch (error) {
      console.error('Error updating ticket status:', error);
      alert('Failed to update ticket status');
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
  };

  const handleSave = async () => {
    if (!ticket) return;
    try {
      const updated = await api.updateTicket(ticket.id, formData);
      setTicket(updated);
      setIsEditing(false);
      alert('Ticket updated successfully');
    } catch (error) {
      console.error('Error updating ticket:', error);
      alert('Failed to update ticket');
    }
  };

  const handleDelete = async () => {
    if (!ticket) return;
    if (!window.confirm('Are you sure you want to delete this ticket?')) return;
    try {
      await api.deleteTicket(ticket.id);
      alert('Ticket deleted successfully');
      navigate('/tickets');
    } catch (error) {
      console.error('Error deleting ticket:', error);
      alert('Failed to delete ticket');
    }
  };

  if (loading) {
    return (
      <Layout title="Ticket Details">
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </Layout>
    );
  }

  if (!ticket) {
    return (
      <Layout title="Ticket Details">
        <div className="text-center py-12">
          <p className="text-gray-500">Ticket not found</p>
          <button onClick={() => navigate(-1)} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded">
            Go Back
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title={`Ticket: ${ticket.subject}`}>
      <div className="space-y-4">
        {isEditing ? (
          <div>
            <label className="block font-medium mb-1" htmlFor="subject">Subject</label>
            <input
              id="subject"
              name="subject"
              type="text"
              value={formData.subject}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded px-3 py-2 mb-3"
            />
            <label className="block font-medium mb-1" htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded px-3 py-2 mb-3"
              rows={4}
            />
            <label className="block font-medium mb-1" htmlFor="category">Category</label>
            <input
              id="category"
              name="category"
              type="text"
              value={formData.category}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded px-3 py-2 mb-3"
            />
            <label className="block font-medium mb-1" htmlFor="priority">Priority</label>
            <select
              id="priority"
              name="priority"
              value={formData.priority}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded px-3 py-2 mb-3"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
            <button onClick={handleSave} className="px-4 py-2 bg-green-600 text-white rounded mr-2">Save</button>
            <button onClick={handleEditToggle} className="px-4 py-2 bg-gray-400 text-white rounded">Cancel</button>
          </div>
        ) : (
          <div>
            <h2 className="text-xl font-semibold">{ticket.subject}</h2>
            <p className="text-gray-700">{ticket.description}</p>
            <p className="mt-2 text-sm text-gray-500">Category: {ticket.categoryData?.name || 'N/A'}</p>
            <p className="text-sm text-gray-500">Priority: {ticket.priority}</p>
            <p className="text-sm text-gray-500">Status: {status}</p>
            {(user?.role === 'admin' || user?.role === 'agent' || user?.id === ticket.userId) && (
              <div className="mt-4">
                <button onClick={handleEditToggle} className="px-4 py-2 bg-blue-600 text-white rounded mr-2">Edit</button>
                <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded">Delete</button>
              </div>
            )}
            {user?.role === 'admin' || user?.role === 'agent' ? (
              <div className="mt-4">
                <label htmlFor="status" className="block font-medium mb-1">
                  Update Status
                </label>
                <select
                  id="status"
                  value={status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className="border border-gray-300 rounded px-3 py-2"
                >
                  <option value="open">Open</option>
                  <option value="in-progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default TicketDetail;
