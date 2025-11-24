import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../config/axios";

export default function AdminAuthPage() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await axios.post("/api/users/login", {
        email: formData.email,
        password: formData.password
      });

      // Verificar se o usuário é admin
      if (response.data.user && response.data.user.role === 'admin') {
        localStorage.setItem("userId", response.data.user.id.toString());
        localStorage.setItem("username", response.data.user.username);
        localStorage.setItem("userRole", response.data.user.role); // Salvar role
        
        navigate("/admin/dashboard"); // Redirecionar para dashboard admin
      } else {
        setError("Acesso negado. Apenas administradores podem acessar esta área.");
      }
      
    } catch (err) {
      console.error("Admin login error:", err);
      setError(err.response?.data?.error || "Erro ao processar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const goToUserLogin = () => {
    navigate("/auth");
  };

  return (
    <section className="min-h-screen flex items-center justify-center bg-gray-900 px-4 py-8">
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-lg p-6 sm:p-8">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-white mb-2">
            Área Administrativa
          </h2>
          <p className="text-gray-400 text-sm">
            Acesso restrito para administradores
          </p>
        </div>
        
        {error && (
          <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded mb-4 text-center">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-300">
              Email Administrativo
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="admin@exemplo.com"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-300">
              Senha
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 px-4 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-md transition duration-200 disabled:opacity-50"
          >
            {loading ? "Verificando acesso..." : "Acessar Painel Admin"}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-gray-700">
          <p className="text-center text-gray-400">
            É um usuário comum?{" "}
            <button 
              onClick={() => navigate("/")}
              className="text-blue-500 hover:underline font-medium"
            >
              Faça login aqui
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}