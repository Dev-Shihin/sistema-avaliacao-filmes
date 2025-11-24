import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

export default function AdminSidebar({ onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("dashboard");

  const menuItems = [
    {
      id: "dashboard",
      name: "Dashboard",
      icon: "📊",
      path: "/admin/dashboard"
    },
    {
      id: "users",
      name: "Gerenciar Usuários",
      icon: "👥",
      path: "/admin/users"
    },
    {
      id: "ratings",
      name: "Avaliações",
      icon: "⭐",
      path: "/admin/ratings"
    },
    {
      id: "stats",
      name: "Estatísticas",
      icon: "📈",
      path: "/admin/stats"
    }
  ];

  const handleNavigation = (item) => {
    setActiveTab(item.id);
    navigate(item.path);
    onClose(); // Fechar sidebar no mobile
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <div className="h-full flex flex-col">
      {/* Logo */}
      <div className="flex items-center justify-between p-6 border-b border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="bg-purple-600 p-2 rounded-lg">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">Admin Panel</h1>
            <p className="text-gray-400 text-xs">Sistema de Filmes</p>
          </div>
        </div>
        
        {/* Botão fechar (mobile) */}
        <button
          onClick={onClose}
          className="lg:hidden text-gray-400 hover:text-white"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Menu de Navegação */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => handleNavigation(item)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition duration-200 ${
              isActive(item.path)
                ? "bg-purple-600 text-white"
                : "text-gray-300 hover:bg-gray-700 hover:text-white"
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span className="font-medium">{item.name}</span>
          </button>
        ))}
      </nav>

      {/* Footer do Sidebar */}
      <div className="p-4 border-t border-gray-700">
        <div className="bg-gray-750 rounded-lg p-4">
          <p className="text-gray-400 text-sm">
            Logado como: <span className="text-white font-medium">{localStorage.getItem("username")}</span>
          </p>
          <p className="text-gray-500 text-xs mt-1">
            Painel Administrativo
          </p>
        </div>
      </div>
    </div>
  );
}