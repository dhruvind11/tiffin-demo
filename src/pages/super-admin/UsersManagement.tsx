import { useEffect, useState } from "react";
import { Layout } from "../../components/Layout";
import { Home, Store as StoreIcon, Users as UsersIcon, Settings } from "lucide-react";
import { storageService } from "../../services/storageService";
import { User, UserRole } from "../../types";

export function UsersManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [filter, setFilter] = useState<UserRole | "ALL">("ALL");

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = () => {
    setUsers(storageService.getUsers());
  };

  const navigation = [
    { name: "Dashboard", path: "/super-admin", icon: <Home className="w-5 h-5" /> },
    { name: "Stores", path: "/super-admin/stores", icon: <StoreIcon className="w-5 h-5" /> },
    { name: "Users", path: "/super-admin/users", icon: <UsersIcon className="w-5 h-5" /> },
    { name: "Configuration", path: "/super-admin/config", icon: <Settings className="w-5 h-5" /> },
  ];

  const filteredUsers = filter === "ALL" ? users : users.filter((u) => u.role === filter);

  const stores = storageService.getStores();

  return (
    <Layout navigation={navigation}>
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Manage Users</h1>

        <div className="bg-white rounded-lg shadow mb-6 p-4">
          <div className="flex gap-2">
            {["ALL", "SUPER_ADMIN", "STORE_ADMIN", "CUSTOMER"].map((role) => (
              <button
                key={role}
                onClick={() => setFilter(role as typeof filter)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filter === role
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {role.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Store</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredUsers.map((user) => {
                const store = stores.find((s) => s.id === user.storeId);
                return (
                  <tr key={user.id}>
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-800">{user.name}</p>
                    </td>
                    <td className="px-6 py-4 text-gray-700">{user.email}</td>
                    <td className="px-6 py-4 text-gray-700">{user.phone}</td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs rounded-full font-medium">
                        {user.role.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-700">
                      {store ? store.name : "-"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredUsers.length === 0 && (
            <div className="text-center py-12">
              <UsersIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No users found</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
