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
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Notifications</h1>
            <p className="text-slate-500 mt-1">
              {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}` : 'All caught up!'}
            </p>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="bg-indigo-50 text-indigo-600 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-100 transition"
            >
              ✓ Mark All Read
            </button>
          )}
        </div>

        {/* Empty State */}
        {notifications.length === 0 && (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-100">
            <div className="text-5xl mb-4">🔔</div>
            <h3 className="text-xl font-semibold text-slate-700">No notifications yet</h3>
            <p className="text-slate-500 mt-2">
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
                className={`flex items-start gap-4 bg-white rounded-2xl border shadow-sm p-5 cursor-pointer hover:shadow-md transition-all ${
                  !notif.is_read
                    ? 'border-indigo-100 bg-indigo-50/30'
                    : 'border-slate-100'
                }`}
              >
                {/* Icon */}
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center flex-shrink-0 shadow-sm text-lg">
                  {typeIcons[notif.type] || typeIcons.default}
                </div>

                {/* Content */}
                <div className="flex-1">
                  <p className={`text-sm leading-relaxed ${!notif.is_read ? 'font-semibold text-slate-800' : 'text-slate-600'}`}>
                    {notif.message}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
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
                    <div className="w-2 h-2 bg-indigo-500 rounded-full" />
                    <span className="text-xs text-indigo-600 font-semibold">New</span>
                  </div>
                ) : (
                  <span className="text-xs text-slate-300 flex-shrink-0">Read</span>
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