import { useEffect, useState } from "react";
import { Layout } from "../../components/Layout";
import { Home, Package, Settings, Calendar, FileText, Check } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { storageService } from "../../services/storageService";
import { Subscription } from "../../types";
import { formatCurrency, formatDate } from "../../utils/helpers";
import { Button } from "../../components/Button";
import { useToast } from "../../components/Toast";

export function StoreSubscriptions() {
  const { currentUser } = useAuth();
  const { showToast, ToastContainer } = useToast();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [filter, setFilter] = useState<"ALL" | "ACTIVE" | "PAUSED" | "EXPIRED">("ALL");

  useEffect(() => {
    loadSubscriptions();
  }, [currentUser]);

  const loadSubscriptions = () => {
    if (currentUser?.storeId) {
      const allSubs = storageService.getSubscriptions();
      const storeSubs = allSubs.filter((s) => s.storeId === currentUser.storeId);
      setSubscriptions(storeSubs);
    }
  };

  const handleMarkPaid = (subId: string) => {
    const allSubs = storageService.getSubscriptions();
    const index = allSubs.findIndex((s) => s.id === subId);
    if (index >= 0) {
      allSubs[index].paymentStatus = "PAID";
      storageService.setSubscriptions(allSubs);
      loadSubscriptions();
      showToast("Payment marked as paid", "success");
    }
  };

  const navigation = [
    { name: "Dashboard", path: "/store-admin", icon: <Home className="w-5 h-5" /> },
    { name: "Subscriptions", path: "/store-admin/subscriptions", icon: <Package className="w-5 h-5" /> },
    { name: "Daily Prep Sheet", path: "/store-admin/prep-sheet", icon: <Calendar className="w-5 h-5" /> },
    { name: "Plans & Add-ons", path: "/store-admin/plans", icon: <FileText className="w-5 h-5" /> },
    { name: "Store Settings", path: "/store-admin/settings", icon: <Settings className="w-5 h-5" /> },
  ];

  const filteredSubs =
    filter === "ALL" ? subscriptions : subscriptions.filter((s) => s.status === filter);

  const users = storageService.getUsers();
  const plans = storageService.getPlans();

  return (
    <Layout navigation={navigation}>
      <ToastContainer />
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Manage Subscriptions</h1>

        <div className="bg-white rounded-lg shadow mb-6 p-4">
          <div className="flex gap-2">
            {["ALL", "ACTIVE", "PAUSED", "EXPIRED"].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status as typeof filter)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filter === status
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {filteredSubs.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-12 text-center">
              <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No subscriptions found</p>
            </div>
          ) : (
            filteredSubs.map((sub) => {
              const customer = users.find((u) => u.id === sub.customerId);
              const plan = plans.find((p) => p.id === sub.planId);
              return (
                <div key={sub.id} className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">{customer?.name}</h3>
                      <p className="text-gray-600">{plan?.name}</p>
                      <div className="mt-2 space-y-1 text-sm text-gray-600">
                        <p>Email: {customer?.email}</p>
                        <p>Phone: {customer?.phone}</p>
                      </div>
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
                    <div className="mb-4 p-3 bg-blue-50 rounded-lg text-sm">
                      <p className="font-medium text-gray-700 mb-1">Customer Instructions:</p>
                      <p className="text-gray-700">{sub.globalComment}</p>
                    </div>
                  )}

                  {sub.paymentStatus === "PENDING" && (
                    <Button variant="success" onClick={() => handleMarkPaid(sub.id)}>
                      <Check className="w-4 h-4 mr-2" />
                      Mark as Paid
                    </Button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </Layout>
  );
}
