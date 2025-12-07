import { useEffect, useState } from "react";
import { Layout } from "../../components/Layout";
import { Home, Store as StoreIcon, Users, Settings, Plus, Pencil, ToggleLeft, ToggleRight } from "lucide-react";
import { storageService } from "../../services/storageService";
import { Store } from "../../types";
import { Button } from "../../components/Button";
import { useToast } from "../../components/Toast";
import { generateId } from "../../utils/helpers";

export function StoresManagement() {
  const { showToast, ToastContainer } = useToast();
  const [stores, setStores] = useState<Store[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Store | null>(null);
  const [form, setForm] = useState({
    name: "",
    address: "",
    logoUrl: "",
    contactNumber: "",
    deliveryZones: "",
    commissionRate: 10,
  });

  useEffect(() => {
    loadStores();
  }, []);

  const loadStores = () => {
    setStores(storageService.getStores());
  };

  const navigation = [
    { name: "Dashboard", path: "/super-admin", icon: <Home className="w-5 h-5" /> },
    { name: "Stores", path: "/super-admin/stores", icon: <StoreIcon className="w-5 h-5" /> },
    { name: "Users", path: "/super-admin/users", icon: <Users className="w-5 h-5" /> },
    { name: "Configuration", path: "/super-admin/config", icon: <Settings className="w-5 h-5" /> },
  ];

  const handleSave = () => {
    const allStores = storageService.getStores();
    if (editing) {
      const index = allStores.findIndex((s) => s.id === editing.id);
      allStores[index] = {
        ...editing,
        ...form,
        deliveryZones: form.deliveryZones.split(",").map((z) => z.trim()),
      };
      showToast("Store updated successfully", "success");
    } else {
      const newStore: Store = {
        id: generateId(),
        ...form,
        deliveryZones: form.deliveryZones.split(",").map((z) => z.trim()),
        isActive: true,
      };
      allStores.push(newStore);
      showToast("Store created successfully", "success");
    }
    storageService.setStores(allStores);
    setShowModal(false);
    setEditing(null);
    setForm({ name: "", address: "", logoUrl: "", contactNumber: "", deliveryZones: "", commissionRate: 10 });
    loadStores();
  };

  const handleToggleActive = (storeId: string) => {
    const allStores = storageService.getStores();
    const index = allStores.findIndex((s) => s.id === storeId);
    if (index >= 0) {
      allStores[index].isActive = !allStores[index].isActive;
      storageService.setStores(allStores);
      showToast(`Store ${allStores[index].isActive ? "activated" : "deactivated"}`, "success");
      loadStores();
    }
  };

  const openEdit = (store: Store) => {
    setEditing(store);
    setForm({
      name: store.name,
      address: store.address,
      logoUrl: store.logoUrl,
      contactNumber: store.contactNumber,
      deliveryZones: store.deliveryZones.join(", "),
      commissionRate: store.commissionRate,
    });
    setShowModal(true);
  };

  return (
    <Layout navigation={navigation}>
      <ToastContainer />
      <div>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Manage Stores</h1>
          <Button onClick={() => setShowModal(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Store
          </Button>
        </div>

        <div className="space-y-4">
          {stores.map((store) => (
            <div key={store.id} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-start justify-between">
                <div className="flex gap-4">
                  <img src={store.logoUrl} alt={store.name} className="w-20 h-20 rounded-lg object-cover" />
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">{store.name}</h3>
                    <p className="text-gray-600">{store.address}</p>
                    <p className="text-sm text-gray-600 mt-1">Contact: {store.contactNumber}</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {store.deliveryZones.map((zone) => (
                        <span key={zone} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                          {zone}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => openEdit(store)}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={store.isActive ? "danger" : "success"}
                    onClick={() => handleToggleActive(store.id)}
                  >
                    {store.isActive ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
              <div className="mt-4 flex gap-4 text-sm">
                <span className="text-gray-600">Commission: {store.commissionRate}%</span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    store.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {store.isActive ? "Active" : "Inactive"}
                </span>
              </div>
            </div>
          ))}
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold mb-4">{editing ? "Edit Store" : "Add Store"}</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Store Name</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Address</label>
                  <textarea
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    rows={2}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Logo URL</label>
                  <input
                    type="text"
                    value={form.logoUrl}
                    onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Contact Number</label>
                  <input
                    type="text"
                    value={form.contactNumber}
                    onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Delivery Zones (comma-separated)</label>
                  <input
                    type="text"
                    value={form.deliveryZones}
                    onChange={(e) => setForm({ ...form, deliveryZones: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Commission Rate (%)</label>
                  <input
                    type="number"
                    value={form.commissionRate}
                    onChange={(e) => setForm({ ...form, commissionRate: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div className="flex gap-3">
                  <Button onClick={handleSave} className="flex-1">Save</Button>
                  <Button variant="secondary" onClick={() => { setShowModal(false); setEditing(null); }} className="flex-1">Cancel</Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
