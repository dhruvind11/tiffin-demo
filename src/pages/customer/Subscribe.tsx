import { useEffect, useState } from "react";
import { Layout } from "../../components/Layout";
import { Home, ShoppingBag, FileText, Bell, Calendar } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import { storageService } from "../../services/storageService";
import { Store, Plan, AddOn, Subscription, SubscriptionDate } from "../../types";
import { formatCurrency, generateId, generateDateRange, getDaysInPlan } from "../../utils/helpers";
import { Button } from "../../components/Button";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../components/Toast";

interface SelectedAddOn {
  addOnId: string;
  quantity: number;
}

interface DateWithAddOns {
  date: string;
  addons: SelectedAddOn[];
  comment: string;
}

export function Subscribe() {
  const { storeId, planId } = useParams<{ storeId: string; planId: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { showToast, ToastContainer } = useToast();

  const [store, setStore] = useState<Store | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [addOns, setAddOns] = useState<AddOn[]>([]);
  const [startDate, setStartDate] = useState("");
  const [selectedDates, setSelectedDates] = useState<Set<string>>(new Set());
  const [dateDetails, setDateDetails] = useState<Map<string, DateWithAddOns>>(new Map());
  const [globalAddOns, setGlobalAddOns] = useState<SelectedAddOn[]>([]);
  const [globalComment, setGlobalComment] = useState("");
  const [paymentMode, setPaymentMode] = useState<"ONLINE" | "OFFLINE">("ONLINE");
  const [step, setStep] = useState(1);

  useEffect(() => {
    if (storeId && planId) {
      const allStores = storageService.getStores();
      setStore(allStores.find((s) => s.id === storeId) || null);

      const allPlans = storageService.getPlans();
      setPlan(allPlans.find((p) => p.id === planId) || null);

      const allAddOns = storageService.getAddOns();
      setAddOns(allAddOns.filter((a) => a.storeId === storeId && a.isActive));
    }
  }, [storeId, planId]);

  useEffect(() => {
    if (startDate && plan) {
      const dates = generateDateRange(new Date(startDate), getDaysInPlan(plan.type));
      setSelectedDates(new Set(dates));
      const newDateDetails = new Map();
      dates.forEach((date) => {
        newDateDetails.set(date, { date, addons: [], comment: "" });
      });
      setDateDetails(newDateDetails);
    }
  }, [startDate, plan]);

  const navigation = [
    { name: "Dashboard", path: "/customer", icon: <Home className="w-5 h-5" /> },
    { name: "Browse Stores", path: "/customer/stores", icon: <ShoppingBag className="w-5 h-5" /> },
    { name: "My Subscriptions", path: "/customer/subscriptions", icon: <FileText className="w-5 h-5" /> },
    { name: "Notifications", path: "/customer/notifications", icon: <Bell className="w-5 h-5" /> },
  ];

  if (!store || !plan) {
    return (
      <Layout navigation={navigation}>
        <div className="text-center py-12">
          <p className="text-gray-500">Store or plan not found</p>
        </div>
      </Layout>
    );
  }

  const toggleDate = (date: string) => {
    const newSelected = new Set(selectedDates);
    if (newSelected.has(date)) {
      newSelected.delete(date);
      const newDetails = new Map(dateDetails);
      newDetails.delete(date);
      setDateDetails(newDetails);
    } else {
      if (newSelected.size < getDaysInPlan(plan.type)) {
        newSelected.add(date);
        const newDetails = new Map(dateDetails);
        newDetails.set(date, { date, addons: [], comment: "" });
        setDateDetails(newDetails);
      }
    }
    setSelectedDates(newSelected);
  };

  const updateDateAddOn = (date: string, addOnId: string, quantity: number) => {
    const newDetails = new Map(dateDetails);
    const dateDetail = newDetails.get(date);
    if (dateDetail) {
      const existingIndex = dateDetail.addons.findIndex((a) => a.addOnId === addOnId);
      if (existingIndex >= 0) {
        if (quantity === 0) {
          dateDetail.addons.splice(existingIndex, 1);
        } else {
          dateDetail.addons[existingIndex].quantity = quantity;
        }
      } else if (quantity > 0) {
        dateDetail.addons.push({ addOnId, quantity });
      }
      newDetails.set(date, dateDetail);
      setDateDetails(newDetails);
    }
  };

  const updateDateComment = (date: string, comment: string) => {
    const newDetails = new Map(dateDetails);
    const dateDetail = newDetails.get(date);
    if (dateDetail) {
      dateDetail.comment = comment;
      newDetails.set(date, dateDetail);
      setDateDetails(newDetails);
    }
  };

  const updateGlobalAddOn = (addOnId: string, quantity: number) => {
    const newGlobalAddOns = [...globalAddOns];
    const existingIndex = newGlobalAddOns.findIndex((a) => a.addOnId === addOnId);
    if (existingIndex >= 0) {
      if (quantity === 0) {
        newGlobalAddOns.splice(existingIndex, 1);
      } else {
        newGlobalAddOns[existingIndex].quantity = quantity;
      }
    } else if (quantity > 0) {
      newGlobalAddOns.push({ addOnId, quantity });
    }
    setGlobalAddOns(newGlobalAddOns);
  };

  const applyGlobalAddOns = () => {
    const newDetails = new Map(dateDetails);
    selectedDates.forEach((date) => {
      const dateDetail = newDetails.get(date);
      if (dateDetail) {
        dateDetail.addons = [...globalAddOns];
        newDetails.set(date, dateDetail);
      }
    });
    setDateDetails(newDetails);
    showToast("Add-ons applied to all selected dates", "success");
  };

  const calculateTotal = () => {
    let total = plan.basePrice;
    dateDetails.forEach((detail) => {
      detail.addons.forEach((addon) => {
        const addOnItem = addOns.find((a) => a.id === addon.addOnId);
        if (addOnItem) {
          total += addOnItem.price * addon.quantity;
        }
      });
    });
    return total;
  };

  const handleSubscribe = () => {
    if (!currentUser) return;

    const subscriptionId = generateId();
    const dates = Array.from(selectedDates).sort();
    const endDate = new Date(dates[dates.length - 1]);

    const subscription: Subscription = {
      id: subscriptionId,
      customerId: currentUser.id,
      storeId: store.id,
      planId: plan.id,
      status: "ACTIVE",
      startDate: dates[0],
      endDate: endDate.toISOString().split("T")[0],
      createdAt: new Date().toISOString(),
      totalAmount: calculateTotal(),
      paymentMode,
      paymentStatus: paymentMode === "ONLINE" ? "PAID" : "PENDING",
      globalComment,
    };

    const subscriptionDates: SubscriptionDate[] = Array.from(dateDetails.values()).map((detail) => ({
      id: generateId(),
      subscriptionId,
      date: detail.date,
      isSelected: selectedDates.has(detail.date),
      delivered: false,
      dayComment: detail.comment,
      addons: detail.addons,
    }));

    const allSubscriptions = storageService.getSubscriptions();
    allSubscriptions.push(subscription);
    storageService.setSubscriptions(allSubscriptions);

    const allDates = storageService.getSubscriptionDates();
    allDates.push(...subscriptionDates);
    storageService.setSubscriptionDates(allDates);

    showToast("Subscription created successfully!", "success");
    setTimeout(() => navigate("/customer/subscriptions"), 1000);
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <Layout navigation={navigation}>
      <ToastContainer />
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Subscribe to {plan.name}</h1>
          <p className="text-gray-600 mb-4">{store.name}</p>

          <div className="flex items-center gap-4 mb-6">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`flex-1 h-2 rounded ${
                  step >= s ? "bg-blue-600" : "bg-gray-200"
                }`}
              />
            ))}
          </div>

          {step === 1 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Step 1: Select Start Date</h2>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Date
                </label>
                <input
                  type="date"
                  min={today}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              {startDate && (
                <div className="mb-6">
                  <h3 className="font-medium mb-2">Selected Dates ({selectedDates.size}/{getDaysInPlan(plan.type)})</h3>
                  <div className="grid grid-cols-7 gap-2">
                    {generateDateRange(
                      new Date(startDate),
                      plan.type === "MONTHLY_26" ? 35 : getDaysInPlan(plan.type) + 5
                    ).map((date) => {
                      const isSelected = selectedDates.has(date);
                      const canSelect = selectedDates.size < getDaysInPlan(plan.type) || isSelected;
                      return (
                        <button
                          key={date}
                          onClick={() => canSelect && toggleDate(date)}
                          disabled={!canSelect && !isSelected}
                          className={`p-2 text-sm rounded ${
                            isSelected
                              ? "bg-blue-600 text-white"
                              : canSelect
                              ? "bg-gray-100 hover:bg-gray-200"
                              : "bg-gray-50 text-gray-400 cursor-not-allowed"
                          }`}
                        >
                          {new Date(date).getDate()}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <Button
                onClick={() => setStep(2)}
                disabled={selectedDates.size !== getDaysInPlan(plan.type)}
              >
                Next: Add-ons
              </Button>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Step 2: Plan-Level Add-ons</h2>
              <p className="text-sm text-gray-600 mb-4">
                These add-ons will be applied to all selected dates
              </p>

              <div className="space-y-3 mb-6">
                {addOns.map((addOn) => {
                  const quantity = globalAddOns.find((a) => a.addOnId === addOn.id)?.quantity || 0;
                  return (
                    <div key={addOn.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{addOn.name}</p>
                        <p className="text-sm text-gray-600">{addOn.description}</p>
                        <p className="text-sm font-bold text-blue-600 mt-1">
                          {formatCurrency(addOn.price)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateGlobalAddOn(addOn.id, Math.max(0, quantity - 1))}
                          className="w-8 h-8 bg-gray-200 rounded hover:bg-gray-300"
                        >
                          -
                        </button>
                        <span className="w-8 text-center">{quantity}</span>
                        <button
                          onClick={() => updateGlobalAddOn(addOn.id, quantity + 1)}
                          className="w-8 h-8 bg-blue-600 text-white rounded hover:bg-blue-700"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-4">
                <Button variant="secondary" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button onClick={applyGlobalAddOns}>Apply to All Dates</Button>
                <Button onClick={() => setStep(3)}>Next: Customize Dates</Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Step 3: Customize Individual Dates</h2>
              <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
                {Array.from(selectedDates)
                  .sort()
                  .map((date) => {
                    const detail = dateDetails.get(date);
                    return (
                      <div key={date} className="border rounded-lg p-4">
                        <h3 className="font-medium mb-3 flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          {new Date(date).toLocaleDateString("en-IN", {
                            weekday: "long",
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </h3>

                        <div className="grid grid-cols-2 gap-2 mb-3">
                          {addOns.map((addOn) => {
                            const quantity =
                              detail?.addons.find((a) => a.addOnId === addOn.id)?.quantity || 0;
                            return (
                              <div
                                key={addOn.id}
                                className="flex items-center justify-between p-2 bg-gray-50 rounded"
                              >
                                <span className="text-sm">{addOn.name}</span>
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() =>
                                      updateDateAddOn(date, addOn.id, Math.max(0, quantity - 1))
                                    }
                                    className="w-6 h-6 bg-gray-200 rounded text-xs"
                                  >
                                    -
                                  </button>
                                  <span className="w-6 text-center text-sm">{quantity}</span>
                                  <button
                                    onClick={() => updateDateAddOn(date, addOn.id, quantity + 1)}
                                    className="w-6 h-6 bg-blue-600 text-white rounded text-xs"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <input
                          type="text"
                          placeholder="Add comment for this day..."
                          value={detail?.comment || ""}
                          onChange={(e) => updateDateComment(date, e.target.value)}
                          className="w-full px-3 py-2 border rounded text-sm"
                        />
                      </div>
                    );
                  })}
              </div>

              <div className="flex gap-4">
                <Button variant="secondary" onClick={() => setStep(2)}>
                  Back
                </Button>
                <Button onClick={() => setStep(4)}>Next: Payment</Button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Step 4: Payment & Confirmation</h2>

              <div className="bg-gray-50 p-6 rounded-lg mb-6">
                <h3 className="font-medium mb-4">Order Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Plan Base Price:</span>
                    <span className="font-medium">{formatCurrency(plan.basePrice)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Add-ons Total:</span>
                    <span className="font-medium">
                      {formatCurrency(calculateTotal() - plan.basePrice)}
                    </span>
                  </div>
                  <div className="border-t pt-2 flex justify-between text-lg font-bold">
                    <span>Total Amount:</span>
                    <span className="text-blue-600">{formatCurrency(calculateTotal())}</span>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Global Comment (Optional)
                </label>
                <textarea
                  value={globalComment}
                  onChange={(e) => setGlobalComment(e.target.value)}
                  placeholder="Add general instructions (e.g., Less oil, No onion)"
                  className="w-full px-4 py-2 border rounded-lg"
                  rows={3}
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Mode
                </label>
                <div className="flex gap-4">
                  <button
                    onClick={() => setPaymentMode("ONLINE")}
                    className={`flex-1 p-4 border-2 rounded-lg ${
                      paymentMode === "ONLINE" ? "border-blue-600 bg-blue-50" : "border-gray-300"
                    }`}
                  >
                    <p className="font-medium">Online Payment</p>
                    <p className="text-sm text-gray-600">Pay now</p>
                  </button>
                  <button
                    onClick={() => setPaymentMode("OFFLINE")}
                    className={`flex-1 p-4 border-2 rounded-lg ${
                      paymentMode === "OFFLINE" ? "border-blue-600 bg-blue-50" : "border-gray-300"
                    }`}
                  >
                    <p className="font-medium">Offline Payment</p>
                    <p className="text-sm text-gray-600">Pay later</p>
                  </button>
                </div>
              </div>

              <div className="flex gap-4">
                <Button variant="secondary" onClick={() => setStep(3)}>
                  Back
                </Button>
                <Button variant="success" onClick={handleSubscribe} className="flex-1">
                  {paymentMode === "ONLINE" ? "Pay & Subscribe" : "Confirm Subscription"}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
