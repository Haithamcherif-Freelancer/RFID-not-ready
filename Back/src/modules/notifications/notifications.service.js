import { notificationsRepository } from './notifications.repository.js';
import { NotFoundError, AuthorizationError } from '../../utils/errors.js';
import { buildPagination, buildMeta } from '../../utils/pagination.js';

export const notificationsService = {
  list: async (query, currentUser) => {
    const { page = 1, limit = 20, isRead } = query;
    const pagination = buildPagination(page, limit);
    const { rows, count } = await notificationsRepository.findByUser(currentUser.sub, {
      ...pagination,
      isRead: isRead !== undefined ? isRead === 'true' || isRead === true : undefined,
    });
    return {
      data: rows,
      meta: buildMeta(pagination.page, pagination.limit, count),
    };
  },

  getUnreadCount: async (currentUser) => {
    const count = await notificationsRepository.countUnread(currentUser.sub);
    return { unreadCount: count };
  },

  markRead: async (id, currentUser) => {
    const notification = await notificationsRepository.findById(id);
    if (!notification) {
      throw new NotFoundError('Notification not found');
    }
    if (notification.userId !== currentUser.sub) {
      throw new AuthorizationError('You do not own this notification');
    }
    return notificationsRepository.markRead(id);
  },

  markAllRead: async (currentUser) => {
    await notificationsRepository.markAllRead(currentUser.sub);
    return { message: 'All notifications marked as read' };
  },
};
