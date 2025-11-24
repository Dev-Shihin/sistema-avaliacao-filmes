import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../config/axios";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    username: "",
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

    const endpoint = isLogin ? "/api/users/login" : "/api/users/register";
    const payload = isLogin
      ? { email: formData.email, password: formData.password }
      : { username: formData.username, email: formData.email, password: formData.password };

    try {
      const response = await axios.post(endpoint, payload);

      if (isLogin && response.data.user) {
        localStorage.setItem("userId", response.data.user.id.toString());
        localStorage.setItem("username", response.data.user.username);
        localStorage.setItem("userRole", response.data.user.role);
      }

      navigate("/app");
      
    } catch (err) {
      console.error("Login error:", err);
      setError(err.response?.data?.error || "Erro ao processar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError("");
    setFormData({ username: "", email: "", password: "" });
  };

  const goToAdminLogin = () => {
    navigate("/admin/auth");
  };

  return (
    <section className="min-h-screen flex items-center justify-center bg-gray-900 px-4 py-8">
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-lg p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-white text-center mb-6">
          {isLogin ? "Login no Sistema" : "Cadastre-se"}
        </h2>
        {error && <p className="text-red-500 text-center mb-4">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-300">
                Username
              </label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required={!isLogin}
                className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-300">
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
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
              className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md transition duration-200 disabled:opacity-50"
          >
            {loading ? "Processando..." : isLogin ? "Entrar" : "Cadastrar"}
          </button>
        </form>

        <div className="mt-6 space-y-4">
          <p className="text-center text-gray-400">
            {isLogin ? "Não tem conta? " : "Já tem conta? "}
            <button onClick={toggleMode} className="text-blue-500 hover:underline">
              {isLogin ? "Cadastre-se aqui" : "Faça login aqui"}
            </button>
          </p>

          {isLogin && (
            <div className="pt-4 border-t border-gray-700">
              <p className="text-center text-gray-400 text-sm">
                É administrador?{" "}
                <button 
                  onClick={goToAdminLogin}
                  className="text-purple-500 hover:underline font-medium"
                >
                  Acessar área administrativa
                </button>
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}