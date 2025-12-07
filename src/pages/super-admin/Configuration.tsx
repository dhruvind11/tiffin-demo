import { useEffect, useState } from "react";
import { Layout } from "../../components/Layout";
import { Home, Store as StoreIcon, Users, Settings } from "lucide-react";
import { storageService } from "../../services/storageService";
import { AppConfig } from "../../types";
import { Button } from "../../components/Button";
import { useToast } from "../../components/Toast";

export function Configuration() {
  const { showToast, ToastContainer } = useToast();
  const [config, setConfig] = useState<AppConfig>({
    defaultCommissionRate: 10,
    notificationDaysBeforeExpiry: 2,
    globalTaxPercentage: 0,
  });

  useEffect(() => {
    const savedConfig = storageService.getConfig();
    setConfig(savedConfig);
  }, []);

  const navigation = [
    { name: "Dashboard", path: "/super-admin", icon: <Home className="w-5 h-5" /> },
    { name: "Stores", path: "/super-admin/stores", icon: <StoreIcon className="w-5 h-5" /> },
    { name: "Users", path: "/super-admin/users", icon: <Users className="w-5 h-5" /> },
    { name: "Configuration", path: "/super-admin/config", icon: <Settings className="w-5 h-5" /> },
  ];

  const handleSave = () => {
    storageService.setConfig(config);
    showToast("Configuration saved successfully", "success");
  };

  const handleReset = () => {
    if (confirm("Are you sure you want to reset all data? This will delete all subscriptions and reload demo data.")) {
      storageService.resetData();
      showToast("Data reset successfully", "success");
      setTimeout(() => window.location.reload(), 1000);
    }
  };

  return (
    <Layout navigation={navigation}>
      <ToastContainer />
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-6">System Configuration</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">General Settings</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Default Commission Rate (%)
                </label>
                <input
                  type="number"
                  value={config.defaultCommissionRate}
                  onChange={(e) =>
                    setConfig({ ...config, defaultCommissionRate: Number(e.target.value) })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Applied to new stores by default
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notification Days Before Expiry
                </label>
                <input
                  type="number"
                  value={config.notificationDaysBeforeExpiry}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      notificationDaysBeforeExpiry: Number(e.target.value),
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Customers will be notified this many days before subscription expires
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Global Tax Percentage (%)
                </label>
                <input
                  type="number"
                  value={config.globalTaxPercentage}
                  onChange={(e) =>
                    setConfig({ ...config, globalTaxPercentage: Number(e.target.value) })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Tax applied to all subscriptions (optional)
                </p>
              </div>

              <Button onClick={handleSave} className="w-full">
                Save Configuration
              </Button>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Data Management</h2>
            <div className="space-y-4">
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h3 className="font-medium text-yellow-800 mb-2">Reset Demo Data</h3>
                <p className="text-sm text-yellow-700 mb-4">
                  This will delete all subscriptions, invoices, and notifications, and reload the
                  demo data with sample stores and users.
                </p>
                <Button variant="danger" onClick={handleReset}>
                  Reset to Demo Data
                </Button>
              </div>

              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h3 className="font-medium text-blue-800 mb-2">Storage Information</h3>
                <div className="text-sm text-blue-700 space-y-1">
                  <p>Stores: {storageService.getStores().length}</p>
                  <p>Users: {storageService.getUsers().length}</p>
                  <p>Plans: {storageService.getPlans().length}</p>
                  <p>Add-ons: {storageService.getAddOns().length}</p>
                  <p>Subscriptions: {storageService.getSubscriptions().length}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
