import { useEffect, useState } from "react";
import { Layout } from "../../components/Layout";
import { Home, Package, Settings, Calendar, FileText } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { storageService } from "../../services/storageService";
import { Store } from "../../types";
import { Button } from "../../components/Button";
import { useToast } from "../../components/Toast";

export function StoreSettings() {
  const { currentUser } = useAuth();
  const { showToast, ToastContainer } = useToast();
  const [store, setStore] = useState<Store | null>(null);
  const [form, setForm] = useState({
    name: "",
    address: "",
    logoUrl: "",
    contactNumber: "",
    deliveryZones: "",
  });

  useEffect(() => {
    if (currentUser?.storeId) {
      const stores = storageService.getStores();
      const foundStore = stores.find((s) => s.id === currentUser.storeId);
      if (foundStore) {
        setStore(foundStore);
        setForm({
          name: foundStore.name,
          address: foundStore.address,
          logoUrl: foundStore.logoUrl,
          contactNumber: foundStore.contactNumber,
          deliveryZones: foundStore.deliveryZones.join(", "),
        });
      }
    }
  }, [currentUser]);

  const navigation = [
    { name: "Dashboard", path: "/store-admin", icon: <Home className="w-5 h-5" /> },
    { name: "Subscriptions", path: "/store-admin/subscriptions", icon: <Package className="w-5 h-5" /> },
    { name: "Daily Prep Sheet", path: "/store-admin/prep-sheet", icon: <Calendar className="w-5 h-5" /> },
    { name: "Plans & Add-ons", path: "/store-admin/plans", icon: <FileText className="w-5 h-5" /> },
    { name: "Store Settings", path: "/store-admin/settings", icon: <Settings className="w-5 h-5" /> },
  ];

  const handleSave = () => {
    if (!store) return;

    const allStores = storageService.getStores();
    const index = allStores.findIndex((s) => s.id === store.id);
    if (index >= 0) {
      allStores[index] = {
        ...store,
        name: form.name,
        address: form.address,
        logoUrl: form.logoUrl,
        contactNumber: form.contactNumber,
        deliveryZones: form.deliveryZones.split(",").map((z) => z.trim()),
      };
      storageService.setStores(allStores);
      showToast("Store settings updated successfully", "success");
    }
  };

  return (
    <Layout navigation={navigation}>
      <ToastContainer />
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Store Settings</h1>

        <div className="bg-white rounded-lg shadow p-6 max-w-2xl">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Store Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
              <textarea
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Logo URL</label>
              <input
                type="text"
                value={form.logoUrl}
                onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Contact Number</label>
              <input
                type="text"
                value={form.contactNumber}
                onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Delivery Zones (comma-separated)
              </label>
              <input
                type="text"
                value={form.deliveryZones}
                onChange={(e) => setForm({ ...form, deliveryZones: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                placeholder="Zone 1, Zone 2, Zone 3"
              />
            </div>

            <Button onClick={handleSave} className="w-full">
              Save Changes
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
