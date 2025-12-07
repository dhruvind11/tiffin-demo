import { useEffect, useState } from "react";
import { Layout } from "../../components/Layout";
import { Home, Package, Settings, Calendar, FileText, TrendingUp } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { storageService } from "../../services/storageService";
import { Subscription } from "../../types";
import { formatCurrency } from "../../utils/helpers";

export function StoreAdminDashboard() {
  const { currentUser } = useAuth();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [todayDeliveries, setTodayDeliveries] = useState(0);

  useEffect(() => {
    if (currentUser?.storeId) {
      const allSubs = storageService.getSubscriptions();
      const storeSubs = allSubs.filter((s) => s.storeId === currentUser.storeId);
      setSubscriptions(storeSubs);

      const today = new Date().toISOString().split("T")[0];
      const allDates = storageService.getSubscriptionDates();
      const todayDates = allDates.filter(
        (d) => d.date === today && d.isSelected
      );

      const todaySubIds = new Set(todayDates.map((d) => d.subscriptionId));
      const todayStoreDeliveries = Array.from(todaySubIds).filter((subId) => {
        const sub = storeSubs.find((s) => s.id === subId);
        return sub && sub.status === "ACTIVE";
      }).length;

      setTodayDeliveries(todayStoreDeliveries);
    }
  }, [currentUser]);

  const navigation = [
    { name: "Dashboard", path: "/store-admin", icon: <Home className="w-5 h-5" /> },
    { name: "Subscriptions", path: "/store-admin/subscriptions", icon: <Package className="w-5 h-5" /> },
    { name: "Daily Prep Sheet", path: "/store-admin/prep-sheet", icon: <Calendar className="w-5 h-5" /> },
    { name: "Plans & Add-ons", path: "/store-admin/plans", icon: <FileText className="w-5 h-5" /> },
    { name: "Store Settings", path: "/store-admin/settings", icon: <Settings className="w-5 h-5" /> },
  ];

  const activeSubscriptions = subscriptions.filter((s) => s.status === "ACTIVE");
  const totalRevenue = subscriptions
    .filter((s) => s.paymentStatus === "PAID")
    .reduce((sum, s) => sum + s.totalAmount, 0);
  const pendingPayments = subscriptions.filter((s) => s.paymentStatus === "PENDING").length;

  return (
    <Layout navigation={navigation}>
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Store Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Subscriptions</p>
                <p className="text-3xl font-bold text-blue-600 mt-2">
                  {activeSubscriptions.length}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Today's Deliveries</p>
                <p className="text-3xl font-bold text-green-600 mt-2">{todayDeliveries}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-3xl font-bold text-emerald-600 mt-2">
                  {formatCurrency(totalRevenue)}
                </p>
              </div>
              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-emerald-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Payments</p>
                <p className="text-3xl font-bold text-orange-600 mt-2">{pendingPayments}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <FileText className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b">
              <h2 className="text-xl font-semibold text-gray-800">Recent Subscriptions</h2>
            </div>
            <div className="p-6">
              {subscriptions.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No subscriptions yet</p>
              ) : (
                <div className="space-y-4">
                  {subscriptions.slice(0, 5).map((sub) => {
                    const customer = storageService
                      .getUsers()
                      .find((u) => u.id === sub.customerId);
                    return (
                      <div
                        key={sub.id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div>
                          <p className="font-medium text-gray-800">{customer?.name}</p>
                          <p className="text-sm text-gray-600">{customer?.email}</p>
                        </div>
                        <div className="text-right">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              sub.status === "ACTIVE"
                                ? "bg-green-100 text-green-800"
                                : sub.status === "PAUSED"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {sub.status}
                          </span>
                          <p className="text-sm text-gray-600 mt-1">
                            {formatCurrency(sub.totalAmount)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b">
              <h2 className="text-xl font-semibold text-gray-800">Quick Actions</h2>
            </div>
            <div className="p-6 space-y-3">
              <a
                href="/store-admin/prep-sheet"
                className="block p-4 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
              >
                <h3 className="font-medium text-gray-800 mb-1">View Preparation Sheet</h3>
                <p className="text-sm text-gray-600">
                  See today's meal preparations and add-on requirements
                </p>
              </a>
              <a
                href="/store-admin/subscriptions"
                className="block p-4 border border-green-200 rounded-lg hover:bg-green-50 transition-colors"
              >
                <h3 className="font-medium text-gray-800 mb-1">Manage Subscriptions</h3>
                <p className="text-sm text-gray-600">
                  View and update subscription details
                </p>
              </a>
              <a
                href="/store-admin/plans"
                className="block p-4 border border-purple-200 rounded-lg hover:bg-purple-50 transition-colors"
              >
                <h3 className="font-medium text-gray-800 mb-1">Manage Plans</h3>
                <p className="text-sm text-gray-600">
                  Add or edit meal plans and add-ons
                </p>
              </a>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
