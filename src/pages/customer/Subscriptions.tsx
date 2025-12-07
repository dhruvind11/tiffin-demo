import { useEffect, useState } from "react";
import { Layout } from "../../components/Layout";
import { Home, ShoppingBag, FileText, Bell, Calendar, Package, MessageSquare } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { storageService } from "../../services/storageService";
import { Subscription, Store, Plan, SubscriptionDate, AddOn } from "../../types";
import { formatCurrency, formatDate } from "../../utils/helpers";
import { Button } from "../../components/Button";
import { useToast } from "../../components/Toast";

export function Subscriptions() {
  const { currentUser } = useAuth();
  const { showToast, ToastContainer } = useToast();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [selectedSub, setSelectedSub] = useState<Subscription | null>(null);
  const [subDates, setSubDates] = useState<SubscriptionDate[]>([]);
  const [addOns, setAddOns] = useState<AddOn[]>([]);

  useEffect(() => {
    loadData();
  }, [currentUser]);

  const loadData = () => {
    const allSubscriptions = storageService.getSubscriptions();
    const userSubs = allSubscriptions.filter((s) => s.customerId === currentUser?.id);
    setSubscriptions(userSubs);
    setStores(storageService.getStores());
    setPlans(storageService.getPlans());
    setAddOns(storageService.getAddOns());
  };

  const navigation = [
    { name: "Dashboard", path: "/customer", icon: <Home className="w-5 h-5" /> },
    { name: "Browse Stores", path: "/customer/stores", icon: <ShoppingBag className="w-5 h-5" /> },
    { name: "My Subscriptions", path: "/customer/subscriptions", icon: <FileText className="w-5 h-5" /> },
    { name: "Notifications", path: "/customer/notifications", icon: <Bell className="w-5 h-5" /> },
  ];

  const handleViewDetails = (sub: Subscription) => {
    setSelectedSub(sub);
    const allDates = storageService.getSubscriptionDates();
    const dates = allDates.filter((d) => d.subscriptionId === sub.id);
    setSubDates(dates);
  };

  const handlePauseResume = (sub: Subscription) => {
    const allSubs = storageService.getSubscriptions();
    const index = allSubs.findIndex((s) => s.id === sub.id);
    if (index >= 0) {
      allSubs[index].status = sub.status === "ACTIVE" ? "PAUSED" : "ACTIVE";
      storageService.setSubscriptions(allSubs);
      loadData();
      showToast(
        `Subscription ${sub.status === "ACTIVE" ? "paused" : "resumed"} successfully`,
        "success"
      );
    }
  };

  const getAddOnName = (addOnId: string) => {
    return addOns.find((a) => a.id === addOnId)?.name || "Unknown";
  };

  return (
    <Layout navigation={navigation}>
      <ToastContainer />
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-6">My Subscriptions</h1>

        {subscriptions.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-lg mb-4">You don't have any subscriptions yet</p>
            <Button onClick={() => (window.location.href = "/customer/stores")}>
              Browse Stores
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {subscriptions.map((sub) => {
              const store = stores.find((s) => s.id === sub.storeId);
              const plan = plans.find((p) => p.id === sub.planId);
              return (
                <div key={sub.id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h2 className="text-xl font-bold text-gray-800">{store?.name}</h2>
                        <p className="text-gray-600">{plan?.name}</p>
                      </div>
                      <span
                        className={`px-4 py-2 rounded-full text-sm font-medium ${
                          sub.status === "ACTIVE"
                            ? "bg-green-100 text-green-800"
                            : sub.status === "PAUSED"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {sub.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
                      <div>
                        <p className="text-gray-600">Start Date</p>
                        <p className="font-medium">{formatDate(sub.startDate)}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">End Date</p>
                        <p className="font-medium">{formatDate(sub.endDate)}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Amount</p>
                        <p className="font-medium text-blue-600">{formatCurrency(sub.totalAmount)}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Payment</p>
                        <p className="font-medium">
                          {sub.paymentMode} -{" "}
                          <span
                            className={
                              sub.paymentStatus === "PAID" ? "text-green-600" : "text-orange-600"
                            }
                          >
                            {sub.paymentStatus}
                          </span>
                        </p>
                      </div>
                    </div>

                    {sub.globalComment && (
                      <div className="mb-4 p-3 bg-blue-50 rounded-lg flex items-start gap-2">
                        <MessageSquare className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-gray-700">{sub.globalComment}</p>
                      </div>
                    )}

                    <div className="flex gap-3">
                      <Button onClick={() => handleViewDetails(sub)}>View Details</Button>
                      {sub.status !== "EXPIRED" && (
                        <Button variant="secondary" onClick={() => handlePauseResume(sub)}>
                          {sub.status === "ACTIVE" ? "Pause" : "Resume"}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {selectedSub && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b sticky top-0 bg-white">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-800">Subscription Details</h2>
                  <button
                    onClick={() => setSelectedSub(null)}
                    className="text-gray-500 hover:text-gray-700 text-2xl"
                  >
                    ×
                  </button>
                </div>
              </div>

              <div className="p-6">
                <div className="mb-6">
                  <h3 className="font-semibold text-lg mb-3">Delivery Schedule</h3>
                  <div className="space-y-3">
                    {subDates
                      .filter((d) => d.isSelected)
                      .sort((a, b) => a.date.localeCompare(b.date))
                      .map((date) => (
                        <div
                          key={date.id}
                          className={`p-4 border rounded-lg ${
                            date.delivered ? "bg-green-50 border-green-300" : "bg-white"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-gray-600" />
                              <span className="font-medium">
                                {new Date(date.date).toLocaleDateString("en-IN", {
                                  weekday: "long",
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                })}
                              </span>
                            </div>
                            {date.delivered && (
                              <span className="px-3 py-1 bg-green-600 text-white text-xs rounded-full">
                                Delivered
                              </span>
                            )}
                          </div>

                          {date.addons.length > 0 && (
                            <div className="mt-2">
                              <p className="text-sm text-gray-600 mb-1">Add-ons:</p>
                              <div className="flex flex-wrap gap-2">
                                {date.addons.map((addon, idx) => (
                                  <span
                                    key={idx}
                                    className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded"
                                  >
                                    {getAddOnName(addon.addOnId)} x{addon.quantity}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {date.dayComment && (
                            <div className="mt-2 p-2 bg-gray-50 rounded text-sm text-gray-700">
                              {date.dayComment}
                            </div>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
