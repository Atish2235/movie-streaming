import { useState, useEffect } from 'react';
import { secureRequest } from '../../utils/security';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [usersResponse, statsResponse] = await Promise.all([
        secureRequest(`${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/api/admin/users`),
        secureRequest(`${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/api/admin/stats`)
      ]);

      const usersData = await usersResponse.json();
      const statsData = await statsResponse.json();

      setUsers(usersData.users || []);
      setStats(statsData.stats || {});
    } catch (err) {
      setError(err.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const updateUserRole = async (userId, newRole) => {
    try {
      const response = await secureRequest(
        `${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/api/admin/users/${userId}/role`,
        {
          method: 'PUT',
          body: JSON.stringify({ role: newRole }),
        }
      );

      if (response.ok) {
        setUsers(users.map(user => 
          user.id === parseInt(userId) ? { ...user, role: newRole } : user
        ));
      }
    } catch (err) {
      setError(err.message || 'Failed to update user role');
    }
  };

  const toggleUserStatus = async (userId, currentStatus) => {
    try {
      const response = await secureRequest(
        `${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/api/admin/users/${userId}/status`,
        {
          method: 'PUT',
          body: JSON.stringify({ is_active: !currentStatus }),
        }
      );

      if (response.ok) {
        setUsers(users.map(user => 
          user.id === parseInt(userId) ? { ...user, is_active: !currentStatus } : user
        ));
      }
    } catch (err) {
      setError(err.message || 'Failed to update user status');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-red-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-gray-400">Manage users and monitor system activity</p>
        </header>

        {error && (
          <div className="mb-6 p-4 bg-red-900 bg-opacity-50 border border-red-500 rounded-lg text-red-200">
            {error}
          </div>
        )}

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-gray-900 bg-opacity-50 backdrop-filter backdrop-blur-lg border border-gray-800 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-300 mb-2">Total Users</h3>
              <p className="text-3xl font-bold text-white">{stats.total_users}</p>
            </div>
            <div className="bg-gray-900 bg-opacity-50 backdrop-filter backdrop-blur-lg border border-gray-800 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-300 mb-2">Active Users</h3>
              <p className="text-3xl font-bold text-green-400">{stats.active_users}</p>
            </div>
            <div className="bg-gray-900 bg-opacity-50 backdrop-filter backdrop-blur-lg border border-gray-800 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-300 mb-2">Admin Users</h3>
              <p className="text-3xl font-bold text-yellow-400">{stats.admin_users}</p>
            </div>
            <div className="bg-gray-900 bg-opacity-50 backdrop-filter backdrop-blur-lg border border-gray-800 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-300 mb-2">New This Week</h3>
              <p className="text-3xl font-bold text-blue-400">{stats.recent_users}</p>
            </div>
          </div>
        )}

        {/* Users Table */}
        <div className="bg-gray-900 bg-opacity-50 backdrop-filter backdrop-blur-lg border border-gray-800 rounded-lg overflow-hidden">
          <div className="p-6 border-b border-gray-800">
            <h2 className="text-2xl font-semibold">User Management</h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-800 bg-opacity-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Joined</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-800 hover:bg-opacity-30 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">#{user.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{user.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <select
                        value={user.role}
                        onChange={(e) => updateUserRole(user.id, e.target.value)}
                        className="bg-gray-800 border border-gray-600 rounded px-3 py-1 text-sm text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => toggleUserStatus(user.id, user.is_active)}
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          user.is_active 
                            ? 'bg-green-900 bg-opacity-50 text-green-300 border border-green-700' 
                            : 'bg-red-900 bg-opacity-50 text-red-300 border border-red-700'
                        }`}
                      >
                        {user.is_active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <button
                        onClick={() => toggleUserStatus(user.id, user.is_active)}
                        className="text-red-400 hover:text-red-300 mr-3"
                      >
                        {user.is_active ? 'Disable' : 'Enable'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
