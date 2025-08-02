import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout/Layout';
import { api } from '../utils/api';
import { Ticket } from '../types';

const barColors: Record<string, string> = {
  open: '#3b82f6', // blue
  'in-progress': '#f97316', // orange
  resolved: '#22c55e', // green
  closed: '#6b7280', // gray
};

const Analytics: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTickets = async () => {
      setLoading(true);
      try {
        const response = await api.getTickets({ limit: 1000 });
        setTickets(response.tickets);
      } catch (error) {
        console.error('Error fetching tickets for analytics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTickets();
  }, []);

  // Aggregate ticket counts by status
  const statusCounts = tickets.reduce<Record<string, number>>((acc, ticket) => {
    acc[ticket.status] = (acc[ticket.status] || 0) + 1;
    return acc;
  }, {});

  const maxCount = Math.max(...Object.values(statusCounts), 1);

  const svgWidth = 400;
  const svgHeight = 200;
  const barWidth = 60;
  const barGap = 30;

  const statuses = ['open', 'in-progress', 'resolved', 'closed'];

  return (
    <Layout title="Analytics" subtitle="Ticket status overview">
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <svg width={svgWidth} height={svgHeight} role="img" aria-label="Ticket status bar graph">
          {statuses.map((status, index) => {
            const count = statusCounts[status] || 0;
            const barHeight = (count / maxCount) * (svgHeight - 40);
            const x = index * (barWidth + barGap) + 40;
            const y = svgHeight - barHeight - 30;

            return (
              <g key={status}>
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  fill={barColors[status]}
                  rx={4}
                  ry={4}
                />
                <text
                  x={x + barWidth / 2}
                  y={svgHeight - 10}
                  textAnchor="middle"
                  fontSize="14"
                  fill="#374151"
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </text>
                <text
                  x={x + barWidth / 2}
                  y={y - 5}
                  textAnchor="middle"
                  fontSize="12"
                  fill="#111827"
                >
                  {count}
                </text>
              </g>
            );
          })}
        </svg>
      )}
    </Layout>
  );
};

export default Analytics;
