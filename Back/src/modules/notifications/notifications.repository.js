let notifsStore = [
  { id: 'notif-01', userId: '1', title: 'Pick-to-Light Staging Complete', message: 'Order ORD-19872647 picked and routed to Zone Sortie A.', isRead: false, link: '/orders', timestamp: '2026-11-18T14:15:30Z' },
  { id: 'notif-02', userId: '1', title: 'Hardware ESP32 Online', message: 'Pick-to-Light LED gateway verified 16 addresses.', isRead: true, link: '/picking', timestamp: '2026-11-18T12:00:00Z' },
  { id: 'notif-03', userId: '1', title: 'Worker Ahmed Badged In', message: 'NFC UID A1:B2:C3:D4 confirmed at entry reader.', isRead: true, link: '/workers', timestamp: '2026-11-18T08:00:00Z' },
];

export const notificationsRepository = {
  findByUser: async (userId, { page = 1, limit = 20, offset = 0, isRead }) => {
    let list = [...notifsStore];
    if (isRead !== undefined) list = list.filter((n) => n.isRead === isRead);
    const count = list.length;
    const rows = list.slice(offset, offset + limit);
    return { rows, count };
  },

  findById: async (id) => {
    return notifsStore.find((n) => n.id === id) || null;
  },

  markRead: async (id) => {
    const notif = await notificationsRepository.findById(id);
    if (notif) notif.isRead = true;
    return notif;
  },

  markAllRead: async (userId) => {
    notifsStore.forEach((n) => { n.isRead = true; });
  },

  countUnread: async (userId) => {
    return notifsStore.filter((n) => !n.isRead).length;
  },

  create: async (data) => {
    const newN = {
      id: `notif-${Date.now()}`,
      ...data,
      isRead: false,
      timestamp: new Date().toISOString(),
    };
    notifsStore.unshift(newN);
    return newN;
  },
};
