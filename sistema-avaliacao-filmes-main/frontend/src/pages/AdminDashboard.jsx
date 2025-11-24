import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "../config/axios";
import AdminLayout from "../components/admin/AdminLayout";
import StatsCards from "../components/admin/StatsCards";
import UsersTable from "../components/admin/UsersTable";
import RatingsPanel from "../components/admin/RatingsPanel";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  
  const getActiveSection = () => {
    const path = location.pathname;
    if (path.includes('/admin/users')) return 'users';
    if (path.includes('/admin/ratings')) return 'ratings';
    if (path.includes('/admin/stats')) return 'stats';
    return 'dashboard'; 
  };

  const activeSection = getActiveSection();

  useEffect(() => {
    checkAdminAccess();
    loadDashboardData();
  }, []);

  // Recarregar dados quando a seção mudar
  useEffect(() => {
    if (activeSection === 'ratings') {
      loadAllRatings();
    }
  }, [activeSection]);

  const checkAdminAccess = () => {
    const userRole = localStorage.getItem("userRole");
    if (userRole !== 'admin') {
      navigate("/auth");
    }
  };

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      const [statsResponse, usersResponse] = await Promise.all([
        axios.get("/api/admin/stats"),
        axios.get("/api/admin/users")
      ]);

      setStats(statsResponse.data);
      setUsers(usersResponse.data);
      
    } catch (err) {
      console.error("Erro ao carregar dashboard:", err);
      if (err.response?.status === 403 || err.response?.status === 401) {
        setError("Acesso negado. Apenas administradores podem acessar esta área.");
        setTimeout(() => navigate("/auth"), 2000);
      } else {
        setError("Erro ao carregar dados do painel.");
      }
    } finally {
      setLoading(false);
    }
  };

  const loadAllRatings = async () => {
    try {
      const response = await axios.get("/api/admin/ratings");
      setRatings(response.data);
    } catch (err) {
      console.error("Erro ao carregar avaliações:", err);
      setError("Erro ao carregar avaliações.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("userId");
    localStorage.removeItem("username");
    localStorage.removeItem("userRole");
    navigate("/auth");
  };

  const renderContent = () => {
    if (loading && activeSection !== 'ratings') {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="text-white text-xl">Carregando...</div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="text-red-400 text-xl">{error}</div>
        </div>
      );
    }

    switch (activeSection) {
      case "dashboard":
        return (
          <>
            {stats && <StatsCards stats={stats} />}
            <div className="mt-8">
              <UsersTable 
                users={users} 
                onUserUpdate={loadDashboardData}
              />
            </div>
          </>
        );
      
      case "users":
        return (
          <UsersTable 
            users={users} 
            onUserUpdate={loadDashboardData}
          />
        );
      
      case "ratings":
        return <RatingsPanel ratings={ratings} onRatingsUpdate={loadAllRatings} />;
      
      case "stats":
        return (
          <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
            <h2 className="text-2xl font-bold text-white mb-6">Estatísticas Detalhadas</h2>
            {stats ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-750 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">📊 Estatísticas de Usuários</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Total de Usuários:</span>
                      <span className="text-white font-semibold">{stats.users.total}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Administradores:</span>
                      <span className="text-purple-400 font-semibold">{stats.users.admins}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Usuários Comuns:</span>
                      <span className="text-blue-400 font-semibold">{stats.users.common_users}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Data da Consulta:</span>
                      <span className="text-gray-400 text-sm">
                        {new Date(stats.system.timestamp).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-750 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">⭐ Estatísticas de Avaliações</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Total de Avaliações:</span>
                      <span className="text-white font-semibold">{stats.ratings.total}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Média de Notas:</span>
                      <span className="text-yellow-400 font-semibold">{stats.ratings.average_rating}/5</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Comentários:</span>
                      <span className="text-green-400 font-semibold">{stats.ratings.with_comments}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Comentários:</span>
                      <span className="text-gray-400 text-sm">
                        {stats.ratings.percentage_with_comments}% das avaliações
                      </span>
                    </div>
                  </div>
                </div>

                {/* Últimos Usuários Cadastrados */}
                <div className="md:col-span-2 bg-gray-750 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">🆕 Últimos Usuários Cadastrados</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    {stats.users.recent_users.map((user) => (
                      <div key={user.id} className="bg-gray-700 rounded-lg p-4 text-center">
                        <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-2">
                          <span className="text-white font-medium text-sm">
                            {user.username.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <p className="text-white text-sm font-medium truncate">{user.username}</p>
                        <p className="text-gray-400 text-xs truncate">{user.email}</p>
                        <p className="text-gray-500 text-xs mt-1">
                          {new Date(user.created_at).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-400 py-8">
                Carregando estatísticas...
              </div>
            )}
          </div>
        );
      
      default:
        return (
          <div className="text-center text-white py-12">
            Seção não encontrada
          </div>
        );
    }
  };

  return (
    <AdminLayout onLogout={handleLogout}>
      {renderContent()}
    </AdminLayout>
  );
}