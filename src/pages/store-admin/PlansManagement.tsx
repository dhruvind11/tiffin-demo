import { useEffect, useState } from "react";
import { Layout } from "../../components/Layout";
import { Home, Package, Settings, Calendar, FileText, Plus, Pencil, Trash2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { storageService } from "../../services/storageService";
import { Plan, AddOn, PlanType } from "../../types";
import { formatCurrency, generateId } from "../../utils/helpers";
import { Button } from "../../components/Button";
import { useToast } from "../../components/Toast";

export function PlansManagement() {
  const { currentUser } = useAuth();
  const { showToast, ToastContainer } = useToast();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [addOns, setAddOns] = useState<AddOn[]>([]);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [showAddOnModal, setShowAddOnModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [editingAddOn, setEditingAddOn] = useState<AddOn | null>(null);

  const [planForm, setPlanForm] = useState({
    name: "",
    type: "SINGLE" as PlanType,
    basePrice: 0,
    description: "",
    allowCustomDates: true,
  });

  const [addOnForm, setAddOnForm] = useState({
    name: "",
    price: 0,
    description: "",
    isActive: true,
  });

  useEffect(() => {
    loadData();
  }, [currentUser]);

  const loadData = () => {
    if (currentUser?.storeId) {
      const allPlans = storageService.getPlans();
      setPlans(allPlans.filter((p) => p.storeId === currentUser.storeId));

      const allAddOns = storageService.getAddOns();
      setAddOns(allAddOns.filter((a) => a.storeId === currentUser.storeId));
    }
  };

  const navigation = [
    { name: "Dashboard", path: "/store-admin", icon: <Home className="w-5 h-5" /> },
    { name: "Subscriptions", path: "/store-admin/subscriptions", icon: <Package className="w-5 h-5" /> },
    { name: "Daily Prep Sheet", path: "/store-admin/prep-sheet", icon: <Calendar className="w-5 h-5" /> },
    { name: "Plans & Add-ons", path: "/store-admin/plans", icon: <FileText className="w-5 h-5" /> },
    { name: "Store Settings", path: "/store-admin/settings", icon: <Settings className="w-5 h-5" /> },
  ];

  const handleSavePlan = () => {
    if (!currentUser?.storeId) return;

    const allPlans = storageService.getPlans();
    if (editingPlan) {
      const index = allPlans.findIndex((p) => p.id === editingPlan.id);
      allPlans[index] = { ...editingPlan, ...planForm };
      showToast("Plan updated successfully", "success");
    } else {
      const newPlan: Plan = {
        id: generateId(),
        storeId: currentUser.storeId,
        ...planForm,
      };
      allPlans.push(newPlan);
      showToast("Plan created successfully", "success");
    }

    storageService.setPlans(allPlans);
    setShowPlanModal(false);
    setEditingPlan(null);
    setPlanForm({ name: "", type: "SINGLE", basePrice: 0, description: "", allowCustomDates: true });
    loadData();
  };

  const handleDeletePlan = (planId: string) => {
    if (confirm("Are you sure you want to delete this plan?")) {
      const allPlans = storageService.getPlans();
      const filtered = allPlans.filter((p) => p.id !== planId);
      storageService.setPlans(filtered);
      showToast("Plan deleted successfully", "success");
      loadData();
    }
  };

  const handleSaveAddOn = () => {
    if (!currentUser?.storeId) return;

    const allAddOns = storageService.getAddOns();
    if (editingAddOn) {
      const index = allAddOns.findIndex((a) => a.id === editingAddOn.id);
      allAddOns[index] = { ...editingAddOn, ...addOnForm };
      showToast("Add-on updated successfully", "success");
    } else {
      const newAddOn: AddOn = {
        id: generateId(),
        storeId: currentUser.storeId,
        ...addOnForm,
      };
      allAddOns.push(newAddOn);
      showToast("Add-on created successfully", "success");
    }

    storageService.setAddOns(allAddOns);
    setShowAddOnModal(false);
    setEditingAddOn(null);
    setAddOnForm({ name: "", price: 0, description: "", isActive: true });
    loadData();
  };

  const handleDeleteAddOn = (addOnId: string) => {
    if (confirm("Are you sure you want to delete this add-on?")) {
      const allAddOns = storageService.getAddOns();
      const filtered = allAddOns.filter((a) => a.id !== addOnId);
      storageService.setAddOns(filtered);
      showToast("Add-on deleted successfully", "success");
      loadData();
    }
  };

  const openEditPlan = (plan: Plan) => {
    setEditingPlan(plan);
    setPlanForm({
      name: plan.name,
      type: plan.type,
      basePrice: plan.basePrice,
      description: plan.description,
      allowCustomDates: plan.allowCustomDates,
    });
    setShowPlanModal(true);
  };

  const openEditAddOn = (addOn: AddOn) => {
    setEditingAddOn(addOn);
    setAddOnForm({
      name: addOn.name,
      price: addOn.price,
      description: addOn.description,
      isActive: addOn.isActive,
    });
    setShowAddOnModal(true);
  };

  return (
    <Layout navigation={navigation}>
      <ToastContainer />
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Manage Plans & Add-ons</h1>

        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold text-gray-800">Meal Plans</h2>
            <Button onClick={() => setShowPlanModal(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Plan
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <div key={plan.id} className="bg-white rounded-lg shadow p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-2">{plan.name}</h3>
                <p className="text-3xl font-bold text-blue-600 mb-2">{formatCurrency(plan.basePrice)}</p>
                <p className="text-sm text-gray-600 mb-4">{plan.description}</p>
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => openEditPlan(plan)} className="flex-1">
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button variant="danger" onClick={() => handleDeletePlan(plan.id)} className="flex-1">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold text-gray-800">Add-ons</h2>
            <Button onClick={() => setShowAddOnModal(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Add-on
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {addOns.map((addOn) => (
              <div key={addOn.id} className="bg-white rounded-lg shadow p-4">
                <h3 className="font-bold text-gray-800">{addOn.name}</h3>
                <p className="text-lg font-bold text-blue-600 my-2">{formatCurrency(addOn.price)}</p>
                <p className="text-xs text-gray-600 mb-3">{addOn.description}</p>
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => openEditAddOn(addOn)} className="flex-1 text-sm py-1">
                    <Pencil className="w-3 h-3" />
                  </Button>
                  <Button variant="danger" onClick={() => handleDeleteAddOn(addOn.id)} className="flex-1 text-sm py-1">
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {showPlanModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <h2 className="text-2xl font-bold mb-4">{editingPlan ? "Edit Plan" : "Add Plan"}</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Plan Name</label>
                  <input
                    type="text"
                    value={planForm.name}
                    onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Type</label>
                  <select
                    value={planForm.type}
                    onChange={(e) => setPlanForm({ ...planForm, type: e.target.value as PlanType })}
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    <option value="SINGLE">Single Day</option>
                    <option value="WEEKLY_6">Weekly (6 Days)</option>
                    <option value="MONTHLY_26">Monthly (26 Days)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Base Price</label>
                  <input
                    type="number"
                    value={planForm.basePrice}
                    onChange={(e) => setPlanForm({ ...planForm, basePrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <textarea
                    value={planForm.description}
                    onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    rows={3}
                  />
                </div>
                <div className="flex gap-3">
                  <Button onClick={handleSavePlan} className="flex-1">Save</Button>
                  <Button variant="secondary" onClick={() => setShowPlanModal(false)} className="flex-1">Cancel</Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {showAddOnModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <h2 className="text-2xl font-bold mb-4">{editingAddOn ? "Edit Add-on" : "Add Add-on"}</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Name</label>
                  <input
                    type="text"
                    value={addOnForm.name}
                    onChange={(e) => setAddOnForm({ ...addOnForm, name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Price</label>
                  <input
                    type="number"
                    value={addOnForm.price}
                    onChange={(e) => setAddOnForm({ ...addOnForm, price: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <input
                    type="text"
                    value={addOnForm.description}
                    onChange={(e) => setAddOnForm({ ...addOnForm, description: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div className="flex gap-3">
                  <Button onClick={handleSaveAddOn} className="flex-1">Save</Button>
                  <Button variant="secondary" onClick={() => setShowAddOnModal(false)} className="flex-1">Cancel</Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
