import React, { createContext, useContext, useState } from 'react';

const NotificationContext = createContext();

const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'Low Stock Alert',
    message: 'High-Torque Stepper Motor (MOT-STP-042) dropped below threshold (6 remaining at B-02-14)',
    type: 'warning',
    timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    isRead: false,
    link: '/inventory',
  },
  {
    id: 'notif-2',
    title: 'Picking Session Completed',
    message: 'Order ORD-2026-8812 verified and picked by Worker Yassine Benali in 4m 12s',
    type: 'success',
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    isRead: false,
    link: '/picking',
  },
  {
    id: 'notif-3',
    title: 'New Inbound Shipment',
    message: 'Consignment PO-9904 (140 SKUs) received at Dock Bay 3. Inspection required.',
    type: 'info',
    timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    isRead: true,
    link: '/stock-movements',
  },
  {
    id: 'notif-4',
    title: 'RFID Scan Match',
    message: 'Automatic Pick-to-Light LED cleared at Location C-04-02 for Pallet RFID-04:F2:A1:99',
    type: 'success',
    timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    isRead: true,
    link: '/picking',
  },
];

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = 'info', duration = 4000) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, duration);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    addToast('All notifications marked as read', 'success');
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        toasts,
        addToast,
        removeToast,
        markAsRead,
        markAllAsRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
}
