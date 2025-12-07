import { useEffect, useState } from "react";
import { Layout } from "../../components/Layout";
import { Home, ShoppingBag, FileText, Bell, AlertCircle, DollarSign } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { storageService } from "../../services/storageService";
import { runNotificationJobs } from "../../services/notificationService";
import { Notification } from "../../types";
import { formatDate } from "../../utils/helpers";

export function Notifications() {
  const { currentUser } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    runNotificationJobs();
    loadNotifications();
  }, [currentUser]);

  const loadNotifications = () => {
    const allNotifications = storageService.getNotifications();
    const userNotifications = allNotifications
      .filter((n) => n.userId === currentUser?.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    setNotifications(userNotifications);
  };

  const markAsRead = (notifId: string) => {
    const allNotifs = storageService.getNotifications();
    const index = allNotifs.findIndex((n) => n.id === notifId);
    if (index >= 0) {
      allNotifs[index].read = true;
      storageService.setNotifications(allNotifs);
      loadNotifications();
    }
  };

  const markAllAsRead = () => {
    const allNotifs = storageService.getNotifications();
    allNotifs.forEach((n) => {
      if (n.userId === currentUser?.id) {
        n.read = true;
      }
    });
    storageService.setNotifications(allNotifs);
    loadNotifications();
  };

  const navigation = [
    { name: "Dashboard", path: "/customer", icon: <Home className="w-5 h-5" /> },
    { name: "Browse Stores", path: "/customer/stores", icon: <ShoppingBag className="w-5 h-5" /> },
    { name: "My Subscriptions", path: "/customer/subscriptions", icon: <FileText className="w-5 h-5" /> },
    { name: "Notifications", path: "/customer/notifications", icon: <Bell className="w-5 h-5" /> },
  ];

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <Layout navigation={navigation}>
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Notifications</h1>
            {unreadCount > 0 && (
              <p className="text-gray-600 mt-1">{unreadCount} unread notification{unreadCount !== 1 ? "s" : ""}</p>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg"
            >
              Mark all as read
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <Bell className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">No notifications yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                className={`bg-white rounded-lg shadow p-4 ${
                  !notif.read ? "border-l-4 border-blue-600" : ""
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                      notif.type === "SUBSCRIPTION_ENDING"
                        ? "bg-orange-100"
                        : "bg-green-100"
                    }`}
                  >
                    {notif.type === "SUBSCRIPTION_ENDING" ? (
                      <AlertCircle className="w-5 h-5 text-orange-600" />
                    ) : (
                      <DollarSign className="w-5 h-5 text-green-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className={`text-gray-800 ${!notif.read ? "font-medium" : ""}`}>
                      {notif.message}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      {formatDate(notif.createdAt)}
                    </p>
                  </div>
                  {!notif.read && (
                    <button
                      onClick={() => markAsRead(notif.id)}
                      className="text-sm text-blue-600 hover:underline"
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
