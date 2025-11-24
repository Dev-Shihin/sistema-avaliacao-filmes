import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../config/axios";

export default function ProfilePage() {
  const [userData, setUserData] = useState({
    username: "",
    email: "",
  });
  const [originalData, setOriginalData] = useState({
    username: "",
    email: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const navigate = useNavigate();

  // Carregar dados do perfil ao montar o componente
  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const response = await axios.get("/api/users/profile");
      const user = response.data;
      setUserData({
        username: user.username,
        email: user.email,
      });
      setOriginalData({
        username: user.username,
        email: user.email,
      });
    } catch (err) {
      console.error("Erro ao carregar perfil:", err);
      if (err.response?.status === 401) {
        navigate("/auth");
      } else {
        setError("Erro ao carregar perfil. Tente novamente.");
      }
    }
  };

  const handleChange = (e) => {
    setUserData({ ...userData, [e.target.name]: e.target.value });
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await axios.put("/api/users/profile", userData);
      
      setSuccess("Perfil atualizado com sucesso!");
      setOriginalData(userData);
      setIsEditing(false);
      
      // Atualizar localStorage se o username mudou
      if (originalData.username !== userData.username) {
        localStorage.setItem("username", userData.username);
      }
      
    } catch (err) {
      console.error("Erro ao atualizar perfil:", err);
      setError(err.response?.data?.error || "Erro ao atualizar perfil. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setUserData(originalData);
    setIsEditing(false);
    setError("");
    setSuccess("");
  };

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
    setError("");
    setSuccess("");
  };

  const hasChanges = () => {
    return userData.username !== originalData.username || 
           userData.email !== originalData.email;
  };

  return (
    <section className="min-h-screen flex items-center justify-center bg-gray-900 px-4 py-8">
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-lg p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-white text-center mb-6">
          Meu Perfil
        </h2>
        
        {error && (
          <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}
        
        {success && (
          <div className="bg-green-900 border border-green-700 text-green-200 px-4 py-3 rounded mb-4">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-300">
              Username
            </label>
            <input
              type="text"
              id="username"
              name="username"
              value={userData.username}
              onChange={handleChange}
              disabled={!isEditing}
              className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-70 disabled:cursor-not-allowed"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-300">
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={userData.email}
              onChange={handleChange}
              disabled={!isEditing}
              className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-70 disabled:cursor-not-allowed"
            />
          </div>

          <div className="pt-4">
            {isEditing ? (
              <div className="flex space-x-3">
                <button
                  type="submit"
                  disabled={loading || !hasChanges()}
                  className="flex-1 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md transition duration-200 disabled:opacity-50"
                >
                  {loading ? "Salvando..." : "Salvar"}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={loading}
                  className="flex-1 py-2 px-4 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-md transition duration-200 disabled:opacity-50"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleEditToggle}
                className="w-full py-2 px-4 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-md transition duration-200"
              >
                Editar Perfil
              </button>
            )}
          </div>
        </form>

        <div className="mt-6 pt-6 border-t border-gray-700">
          <button
            onClick={() => navigate("/app")}
            className="w-full py-2 px-4 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-md transition duration-200"
          >
            Voltar para o App
          </button>
        </div>
      </div>
    </section>
  );
}