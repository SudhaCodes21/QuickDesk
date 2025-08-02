import React, { useEffect, useState } from 'react';
import Layout from '../Layout/Layout';
import { api } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';

interface Notification {
  id: string;
  message: string;
  read: boolean;
  createdAt: string;
}

const NotificationList: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const data = await api.getNotifications();
        setNotifications(data);
      } catch (error) {
        console.error('Error fetching notifications:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchNotifications();
    }
  }, [user]);

  if (loading) {
    return (
      <Layout title="Notifications">
        <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
          <h2 className="text-xl font-semibold mb-4">Notifications</h2>
          <div>Loading notifications...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Notifications">
      <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
        <h2 className="text-xl font-semibold mb-4">Notifications</h2>
        {notifications.length === 0 ? (
          <p>No notifications</p>
        ) : (
          <ul>
            {notifications.map(notification => (
              <li key={notification.id} className={`mb-2 p-2 rounded ${notification.read ? 'bg-gray-100' : 'bg-blue-100'}`}>
                {notification.message}
                <div className="text-xs text-gray-500">{new Date(notification.createdAt).toLocaleString()}</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Layout>
  );
};

export default NotificationList;
