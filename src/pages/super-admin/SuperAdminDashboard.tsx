import { useEffect, useState } from "react";
import { Layout } from "../../components/Layout";
import { Home, Store as StoreIcon, Users, Settings, PlayCircle, TrendingUp } from "lucide-react";
import { storageService } from "../../services/storageService";
import { runNotificationJobs } from "../../services/notificationService";
import { Subscription, Store } from "../../types";
import { formatCurrency } from "../../utils/helpers";
import { Button } from "../../components/Button";
import { useToast } from "../../components/Toast";

export function SuperAdminDashboard() {
  const { showToast, ToastContainer } = useToast();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [stores, setStores] = useState<Store[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setSubscriptions(storageService.getSubscriptions());
    setStores(storageService.getStores());
  };

  const navigation = [
    { name: "Dashboard", path: "/super-admin", icon: <Home className="w-5 h-5" /> },
    { name: "Stores", path: "/super-admin/stores", icon: <StoreIcon className="w-5 h-5" /> },
    { name: "Users", path: "/super-admin/users", icon: <Users className="w-5 h-5" /> },
    { name: "Configuration", path: "/super-admin/config", icon: <Settings className="w-5 h-5" /> },
  ];

  const totalRevenue = subscriptions
    .filter((s) => s.paymentStatus === "PAID")
    .reduce((sum, s) => sum + s.totalAmount, 0);

  const activeStores = stores.filter((s) => s.isActive).length;

  const handleRunJobs = () => {
    runNotificationJobs();
    showToast("Background jobs executed successfully", "success");
  };

  const storeRevenue = stores.map((store) => {
    const revenue = subscriptions
      .filter((s) => s.storeId === store.id && s.paymentStatus === "PAID")
      .reduce((sum, s) => sum + s.totalAmount, 0);
    return { store, revenue };
  });

  return (
    <Layout navigation={navigation}>
      <ToastContainer />
      <div>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Super Admin Dashboard</h1>
          <Button onClick={handleRunJobs}>
            <PlayCircle className="w-4 h-4 mr-2" />
            Run Background Jobs
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Stores</p>
                <p className="text-3xl font-bold text-blue-600 mt-2">{stores.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <StoreIcon className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Stores</p>
                <p className="text-3xl font-bold text-green-600 mt-2">{activeStores}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <StoreIcon className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Subscriptions</p>
                <p className="text-3xl font-bold text-purple-600 mt-2">{subscriptions.length}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-600" />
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
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold text-gray-800">Store-wise Revenue</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Store Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Subscriptions
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Revenue
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Commission Rate
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {storeRevenue.map(({ store, revenue }) => {
                  const storeSubs = subscriptions.filter((s) => s.storeId === store.id);
                  return (
                    <tr key={store.id}>
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-800">{store.name}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            store.isActive
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {store.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-700">{storeSubs.length}</td>
                      <td className="px-6 py-4 font-medium text-blue-600">
                        {formatCurrency(revenue)}
                      </td>
                      <td className="px-6 py-4 text-gray-700">{store.commissionRate}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
