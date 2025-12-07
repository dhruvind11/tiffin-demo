import { useEffect, useState } from "react";
import { Layout } from "../../components/Layout";
import { Home, ShoppingBag, FileText, Bell } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { storageService } from "../../services/storageService";
import { Subscription, Store } from "../../types";
import { formatCurrency, formatDate } from "../../utils/helpers";
import { Link } from "react-router-dom";

export function CustomerDashboard() {
  const { currentUser } = useAuth();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [stores, setStores] = useState<Store[]>([]);

  useEffect(() => {
    const allSubscriptions = storageService.getSubscriptions();
    const userSubscriptions = allSubscriptions.filter(
      (sub) => sub.customerId === currentUser?.id
    );
    setSubscriptions(userSubscriptions);

    const allStores = storageService.getStores();
    setStores(allStores);
  }, [currentUser]);

  const activeSubscriptions = subscriptions.filter((s) => s.status === "ACTIVE");
  const totalSpent = subscriptions
    .filter((s) => s.paymentStatus === "PAID")
    .reduce((sum, s) => sum + s.totalAmount, 0);

  const navigation = [
    { name: "Dashboard", path: "/customer", icon: <Home className="w-5 h-5" /> },
    { name: "Browse Stores", path: "/customer/stores", icon: <ShoppingBag className="w-5 h-5" /> },
    { name: "My Subscriptions", path: "/customer/subscriptions", icon: <FileText className="w-5 h-5" /> },
    { name: "Notifications", path: "/customer/notifications", icon: <Bell className="w-5 h-5" /> },
  ];

  return (
    <Layout navigation={navigation}>
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Subscriptions</p>
                <p className="text-3xl font-bold text-blue-600 mt-2">
                  {activeSubscriptions.length}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <ShoppingBag className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Spent</p>
                <p className="text-3xl font-bold text-green-600 mt-2">
                  {formatCurrency(totalSpent)}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <FileText className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Subscriptions</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">
                  {subscriptions.length}
                </p>
              </div>
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                <FileText className="w-6 h-6 text-gray-600" />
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
                <div className="text-center py-8">
                  <p className="text-gray-500">No subscriptions yet</p>
                  <Link
                    to="/customer/stores"
                    className="text-blue-600 hover:underline mt-2 inline-block"
                  >
                    Browse stores to get started
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {subscriptions.slice(0, 3).map((sub) => {
                    const store = stores.find((s) => s.id === sub.storeId);
                    return (
                      <div
                        key={sub.id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div>
                          <p className="font-medium text-gray-800">{store?.name}</p>
                          <p className="text-sm text-gray-600">
                            {formatDate(sub.startDate)} - {formatDate(sub.endDate)}
                          </p>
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
              <h2 className="text-xl font-semibold text-gray-800">Available Stores</h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {stores.filter((s) => s.isActive).map((store) => (
                  <Link
                    key={store.id}
                    to={`/customer/stores/${store.id}`}
                    className="flex items-center gap-4 p-4 border rounded-lg hover:border-blue-500 hover:shadow-md transition-all"
                  >
                    <img
                      src={store.logoUrl}
                      alt={store.name}
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-800">{store.name}</h3>
                      <p className="text-sm text-gray-600">{store.address}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
