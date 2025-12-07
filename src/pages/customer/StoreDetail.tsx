import { useEffect, useState } from "react";
import { Layout } from "../../components/Layout";
import { Home, ShoppingBag, FileText, Bell, Calendar, Plus } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import { storageService } from "../../services/storageService";
import { Store, Plan, AddOn } from "../../types";
import { formatCurrency, getDaysInPlan } from "../../utils/helpers";
import { Button } from "../../components/Button";

export function StoreDetail() {
  const { storeId } = useParams<{ storeId: string }>();
  const navigate = useNavigate();
  const [store, setStore] = useState<Store | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [addOns, setAddOns] = useState<AddOn[]>([]);

  useEffect(() => {
    if (storeId) {
      const allStores = storageService.getStores();
      const foundStore = allStores.find((s) => s.id === storeId);
      setStore(foundStore || null);

      const allPlans = storageService.getPlans();
      const storePlans = allPlans.filter((p) => p.storeId === storeId);
      setPlans(storePlans);

      const allAddOns = storageService.getAddOns();
      const storeAddOns = allAddOns.filter((a) => a.storeId === storeId && a.isActive);
      setAddOns(storeAddOns);
    }
  }, [storeId]);

  const navigation = [
    { name: "Dashboard", path: "/customer", icon: <Home className="w-5 h-5" /> },
    { name: "Browse Stores", path: "/customer/stores", icon: <ShoppingBag className="w-5 h-5" /> },
    { name: "My Subscriptions", path: "/customer/subscriptions", icon: <FileText className="w-5 h-5" /> },
    { name: "Notifications", path: "/customer/notifications", icon: <Bell className="w-5 h-5" /> },
  ];

  if (!store) {
    return (
      <Layout navigation={navigation}>
        <div className="text-center py-12">
          <p className="text-gray-500">Store not found</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout navigation={navigation}>
      <div>
        <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-8">
          <div className="h-64 overflow-hidden">
            <img
              src={store.logoUrl}
              alt={store.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-8">
            <h1 className="text-4xl font-bold text-gray-800 mb-4">{store.name}</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-600">
              <div>
                <p className="font-medium text-gray-700">Address</p>
                <p>{store.address}</p>
              </div>
              <div>
                <p className="font-medium text-gray-700">Contact</p>
                <p>{store.contactNumber}</p>
              </div>
              <div className="md:col-span-2">
                <p className="font-medium text-gray-700 mb-2">Delivery Zones</p>
                <div className="flex flex-wrap gap-2">
                  {store.deliveryZones.map((zone) => (
                    <span
                      key={zone}
                      className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                    >
                      {zone}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Available Plans</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
              >
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white">
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <p className="text-3xl font-bold">{formatCurrency(plan.basePrice)}</p>
                  <p className="text-sm opacity-90 mt-1">
                    {getDaysInPlan(plan.type)} {getDaysInPlan(plan.type) === 1 ? "day" : "days"}
                  </p>
                </div>
                <div className="p-6">
                  <p className="text-gray-600 mb-4">{plan.description}</p>
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                    <Calendar className="w-4 h-4" />
                    <span>
                      {plan.allowCustomDates ? "Custom dates available" : "Fixed schedule"}
                    </span>
                  </div>
                  <Button
                    onClick={() => navigate(`/customer/subscribe/${storeId}/${plan.id}`)}
                    className="w-full"
                  >
                    Subscribe Now
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {addOns.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Available Add-ons</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {addOns.map((addOn) => (
                <div
                  key={addOn.id}
                  className="bg-white rounded-lg shadow p-4 flex items-start justify-between"
                >
                  <div>
                    <h3 className="font-bold text-gray-800">{addOn.name}</h3>
                    <p className="text-sm text-gray-600 mb-2">{addOn.description}</p>
                    <p className="text-lg font-bold text-blue-600">
                      {formatCurrency(addOn.price)}
                    </p>
                  </div>
                  <Plus className="w-5 h-5 text-gray-400" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
