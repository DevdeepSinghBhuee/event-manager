import { useNotifications } from '../context/NotificationContext';

const typeIcons = {
  booking: '📋',
  invitation: '💌',
  payment: '💳',
  default: '🔔',
};

const AllNotifications = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();

  return (
    <div className="min-h-screen py-10 px-4" style={{ background: '#0a0a0f' }}>
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white" style={{ fontFamily: 'Hanken Grotesk' }}>Notifications</h1>
            <p className="text-slate-500 mt-1">
              {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}` : 'All caught up!'}
            </p>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="px-4 py-2 rounded-xl text-sm font-semibold transition"
              style={{ background: 'rgba(99,102,241,0.1)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.2)' }}
            >
              ✓ Mark All Read
            </button>
          )}
        </div>

        {/* Empty State */}
        {notifications.length === 0 && (
          <div className="text-center py-20 card-dark">
            <div className="text-5xl mb-4">🔔</div>
            <h3 className="text-xl font-semibold text-white mb-2" style={{ fontFamily: 'Hanken Grotesk' }}>No notifications yet</h3>
            <p className="text-slate-500">
              You'll be notified about bookings, invitations and payments here
            </p>
          </div>
        )}

        {/* Notifications List */}
        {notifications.length > 0 && (
          <div className="space-y-3">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => !notif.is_read && markAsRead(notif.id)}
                className="flex items-start gap-4 rounded-2xl p-5 cursor-pointer transition-all"
                style={!notif.is_read
                  ? { background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)' }
                  : { background: '#111118', border: '1px solid rgba(255,255,255,0.06)' }
                }
              >
                {/* Icon */}
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-lg"
                  style={{ background: '#1a1a24', border: '1px solid rgba(255,255,255,0.06)' }}
                >
                  {typeIcons[notif.type] || typeIcons.default}
                </div>

                {/* Content */}
                <div className="flex-1">
                  <p className={`text-sm leading-relaxed ${!notif.is_read ? 'font-semibold text-white' : 'text-slate-400'}`}>
                    {notif.message}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    {new Date(notif.created_at).toLocaleDateString('en-IN', {
                      weekday: 'short',
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>

                {/* Status */}
                {!notif.is_read ? (
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <div className="w-2 h-2 rounded-full" style={{ background: '#6366f1' }} />
                    <span className="text-xs font-semibold" style={{ color: '#a5b4fc' }}>New</span>
                  </div>
                ) : (
                  <span className="text-xs text-slate-600 flex-shrink-0">Read</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AllNotifications;
