import { useEffect, useState } from "react";
import { Layout } from "../../components/Layout";
import { Home, Package, Settings, Calendar, FileText, Download, Printer } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { storageService } from "../../services/storageService";
import { Subscription, SubscriptionDate, User, AddOn } from "../../types";
import { Button } from "../../components/Button";
import { useToast } from "../../components/Toast";

interface PrepItem {
  customer: User;
  subscription: Subscription;
  date: SubscriptionDate;
}

export function PrepSheet() {
  const { currentUser } = useAuth();
  const { showToast, ToastContainer } = useToast();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [prepItems, setPrepItems] = useState<PrepItem[]>([]);
  const [addOns, setAddOns] = useState<AddOn[]>([]);
  const [addOnCounts, setAddOnCounts] = useState<Map<string, number>>(new Map());

  useEffect(() => {
    loadPrepData();
  }, [selectedDate, currentUser]);

  const loadPrepData = () => {
    if (!currentUser?.storeId) return;

    const allSubs = storageService.getSubscriptions();
    const storeSubs = allSubs.filter(
      (s) => s.storeId === currentUser.storeId && s.status === "ACTIVE"
    );

    const allDates = storageService.getSubscriptionDates();
    const selectedDates = allDates.filter(
      (d) => d.date === selectedDate && d.isSelected
    );

    const users = storageService.getUsers();
    const items: PrepItem[] = [];

    selectedDates.forEach((date) => {
      const sub = storeSubs.find((s) => s.id === date.subscriptionId);
      if (sub) {
        const customer = users.find((u) => u.id === sub.customerId);
        if (customer) {
          items.push({ customer, subscription: sub, date });
        }
      }
    });

    setPrepItems(items);

    const allAddOns = storageService.getAddOns();
    const storeAddOns = allAddOns.filter((a) => a.storeId === currentUser.storeId);
    setAddOns(storeAddOns);

    const counts = new Map<string, number>();
    items.forEach((item) => {
      item.date.addons.forEach((addon) => {
        counts.set(addon.addOnId, (counts.get(addon.addOnId) || 0) + addon.quantity);
      });
    });
    setAddOnCounts(counts);
  };

  const handleToggleDelivered = (dateId: string, delivered: boolean) => {
    const allDates = storageService.getSubscriptionDates();
    const index = allDates.findIndex((d) => d.id === dateId);
    if (index >= 0) {
      allDates[index].delivered = delivered;
      storageService.setSubscriptionDates(allDates);
      loadPrepData();
      showToast(
        delivered ? "Marked as delivered" : "Marked as not delivered",
        "success"
      );
    }
  };

  const downloadCSV = () => {
    const headers = ["Customer Name", "Phone", "Address", "Comments", "Add-ons", "Delivered"];
    const rows = prepItems.map((item) => {
      const addonsStr = item.date.addons
        .map((a) => {
          const addon = addOns.find((ao) => ao.id === a.addOnId);
          return `${addon?.name} x${a.quantity}`;
        })
        .join("; ");

      const comments = [
        item.subscription.globalComment,
        item.date.dayComment,
      ]
        .filter(Boolean)
        .join(" | ");

      return [
        item.customer.name,
        item.customer.phone,
        item.customer.email,
        comments,
        addonsStr,
        item.date.delivered ? "Yes" : "No",
      ];
    });

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `prep-sheet-${selectedDate}.csv`;
    a.click();
    showToast("CSV downloaded successfully", "success");
  };

  const handlePrint = () => {
    window.print();
    showToast("Opening print dialog", "success");
  };

  const navigation = [
    { name: "Dashboard", path: "/store-admin", icon: <Home className="w-5 h-5" /> },
    { name: "Subscriptions", path: "/store-admin/subscriptions", icon: <Package className="w-5 h-5" /> },
    { name: "Daily Prep Sheet", path: "/store-admin/prep-sheet", icon: <Calendar className="w-5 h-5" /> },
    { name: "Plans & Add-ons", path: "/store-admin/plans", icon: <FileText className="w-5 h-5" /> },
    { name: "Store Settings", path: "/store-admin/settings", icon: <Settings className="w-5 h-5" /> },
  ];

  return (
    <Layout navigation={navigation}>
      <ToastContainer />
      <div>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Daily Preparation Sheet</h1>
          <div className="flex gap-3">
            <Button onClick={downloadCSV} variant="secondary">
              <Download className="w-4 h-4 mr-2" />
              Download CSV
            </Button>
            <Button onClick={handlePrint} variant="secondary">
              <Printer className="w-4 h-4 mr-2" />
              Print
            </Button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-3 gap-4 flex-1">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600">Total Meals</p>
                <p className="text-2xl font-bold text-blue-600">{prepItems.length}</p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <p className="text-sm text-gray-600">Delivered</p>
                <p className="text-2xl font-bold text-green-600">
                  {prepItems.filter((i) => i.date.delivered).length}
                </p>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-orange-600">
                  {prepItems.filter((i) => !i.date.delivered).length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {addOnCounts.size > 0 && (
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="p-6 border-b">
              <h2 className="text-xl font-semibold text-gray-800">Add-ons Summary</h2>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Array.from(addOnCounts.entries()).map(([addOnId, count]) => {
                  const addOn = addOns.find((a) => a.id === addOnId);
                  return (
                    <div key={addOnId} className="p-4 bg-blue-50 rounded-lg">
                      <p className="text-sm text-gray-600">{addOn?.name}</p>
                      <p className="text-2xl font-bold text-blue-600">{count}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold text-gray-800">Customer List</h2>
          </div>
          <div className="overflow-x-auto">
            {prepItems.length === 0 ? (
              <div className="p-12 text-center">
                <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">No deliveries scheduled for this date</p>
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Customer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Contact
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Add-ons
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Comments
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                      Delivered
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {prepItems.map((item) => (
                    <tr key={item.date.id} className={item.date.delivered ? "bg-green-50" : ""}>
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-800">{item.customer.name}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-600">{item.customer.phone}</p>
                        <p className="text-sm text-gray-600">{item.customer.email}</p>
                      </td>
                      <td className="px-6 py-4">
                        {item.date.addons.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {item.date.addons.map((addon, idx) => {
                              const addOnItem = addOns.find((a) => a.id === addon.addOnId);
                              return (
                                <span
                                  key={idx}
                                  className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded"
                                >
                                  {addOnItem?.name} x{addon.quantity}
                                </span>
                              );
                            })}
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400">None</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-700 max-w-xs">
                          {item.subscription.globalComment && (
                            <p className="mb-1">
                              <span className="font-medium">Global: </span>
                              {item.subscription.globalComment}
                            </p>
                          )}
                          {item.date.dayComment && (
                            <p>
                              <span className="font-medium">Today: </span>
                              {item.date.dayComment}
                            </p>
                          )}
                          {!item.subscription.globalComment && !item.date.dayComment && (
                            <span className="text-gray-400">No comments</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <input
                          type="checkbox"
                          checked={item.date.delivered}
                          onChange={(e) =>
                            handleToggleDelivered(item.date.id, e.target.checked)
                          }
                          className="w-5 h-5 text-green-600 rounded"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
