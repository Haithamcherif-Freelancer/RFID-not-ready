import React, { useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { useNotifications } from '../../context/NotificationContext';
import { formatDate } from '../../utils/format';
import { Bell, Check, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function NotificationsPage() {
  const { notifications, markAsRead, markAllAsRead, unreadCount } = useNotifications();
  const [filter, setFilter] = useState('ALL');

  const filtered = filter === 'UNREAD'
    ? notifications.filter((n) => !n.isRead)
    : notifications;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications Center"
        description="System alerts, Pick-to-Light session updates, NFC check-in logs, and stock alerts."
        breadcrumbs={[{ label: 'Notifications' }]}
        actions={
          <button
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
            className="flex items-center gap-2 h-9 px-4 rounded-full bg-[#24242B] border border-white/[0.08] text-xs font-semibold text-[#D2F822] hover:bg-[#2C2C34] disabled:opacity-40 transition-colors"
          >
            <Check className="h-3.5 w-3.5" /> Mark All as Read
          </button>
        }
      />

      <div className="flex items-center gap-2 text-xs">
        <button
          onClick={() => setFilter('ALL')}
          className={`px-4 py-2 rounded-full font-semibold tracking-wide transition-all ${filter === 'ALL'
            ? 'bg-[#D2F822] text-[#121215] font-bold shadow-[0_0_20px_rgba(210,248,34,0.2)]'
            : 'bg-[#1B1B20] text-[#8E8E98] border border-white/[0.07] hover:text-[#F4F4F6]'
            }`}
        >
          All ({notifications.length})
        </button>
        <button
          onClick={() => setFilter('UNREAD')}
          className={`px-4 py-2 rounded-full font-semibold tracking-wide transition-all ${filter === 'UNREAD'
            ? 'bg-[#D2F822] text-[#121215] font-bold shadow-[0_0_20px_rgba(210,248,34,0.2)]'
            : 'bg-[#1B1B20] text-[#8E8E98] border border-white/[0.07] hover:text-[#F4F4F6]'
            }`}
        >
          Unread Only ({unreadCount})
        </button>
      </div>

      <div className="rounded-2xl border border-white/[0.07] bg-[#1B1B20] shadow-sm divide-y divide-white/[0.06] overflow-hidden">
        {filtered.length > 0 ? (
          filtered.map((notif) => (
            <div
              key={notif.id}
              onClick={() => markAsRead(notif.id)}
              className={`p-4 sm:p-5 flex items-start justify-between gap-4 transition-colors cursor-pointer hover:bg-[#24242B]/50 ${!notif.isRead ? 'bg-[#D2F822]/[0.03]' : ''
                }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="h-9 w-9 rounded-xl bg-[#24242B] flex items-center justify-center shrink-0 border border-white/[0.06] text-[#D2F822]">
                  <Bell className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-sm text-[#F4F4F6]">{notif.title}</h4>
                    {!notif.isRead && (
                      <span className="h-2 w-2 rounded-full bg-[#D2F822] shrink-0" />
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#8E8E98] leading-relaxed">
                    {notif.message}
                  </p>
                  <span className="mt-2 inline-block font-mono text-[11px] text-[#5A5A65]">
                    {formatDate(notif.timestamp)}
                  </span>
                </div>
              </div>

              {notif.link && (
                <Link
                  to={notif.link}
                  className="shrink-0 text-xs font-semibold text-[#D2F822] hover:underline flex items-center gap-1"
                >
                  View <ArrowRight className="h-3 w-3" />
                </Link>
              )}
            </div>
          ))
        ) : (
          <div className="py-12 text-center text-[#8E8E98] text-xs">
            No notifications matching this filter
          </div>
        )}
      </div>
    </div>
  );
}
