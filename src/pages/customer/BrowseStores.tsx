import { useEffect, useState } from "react";
import { Layout } from "../../components/Layout";
import { Home, ShoppingBag, FileText, Bell, MapPin, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { storageService } from "../../services/storageService";
import { Store } from "../../types";

export function BrowseStores() {
  const [stores, setStores] = useState<Store[]>([]);

  useEffect(() => {
    const allStores = storageService.getStores();
    setStores(allStores.filter((s) => s.isActive));
  }, []);

  const navigation = [
    { name: "Dashboard", path: "/customer", icon: <Home className="w-5 h-5" /> },
    { name: "Browse Stores", path: "/customer/stores", icon: <ShoppingBag className="w-5 h-5" /> },
    { name: "My Subscriptions", path: "/customer/subscriptions", icon: <FileText className="w-5 h-5" /> },
    { name: "Notifications", path: "/customer/notifications", icon: <Bell className="w-5 h-5" /> },
  ];

  return (
    <Layout navigation={navigation}>
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Browse Tiffin Stores</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stores.map((store) => (
            <Link
              key={store.id}
              to={`/customer/stores/${store.id}`}
              className="bg-white rounded-lg shadow hover:shadow-xl transition-all overflow-hidden group"
            >
              <div className="h-48 overflow-hidden">
                <img
                  src={store.logoUrl}
                  alt={store.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
              </div>
              <div className="p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-2">{store.name}</h2>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>{store.address}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 flex-shrink-0" />
                    <span>{store.contactNumber}</span>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Delivery Zones:</p>
                  <div className="flex flex-wrap gap-2">
                    {store.deliveryZones.map((zone) => (
                      <span
                        key={zone}
                        className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded"
                      >
                        {zone}
                      </span>
                    ))}
                  </div>
                </div>
                <button className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors">
                  View Plans
                </button>
              </div>
            </Link>
          ))}
        </div>

        {stores.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No stores available at the moment</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
