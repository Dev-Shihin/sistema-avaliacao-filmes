import { useState } from "react";
import axios from "../../config/axios";

export default function UserActions({ user, onClose, onAction }) {
  const [loading, setLoading] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });

  const handleAction = async (action) => {
    setLoading(action);
    setMessage({ type: "", text: "" });

    try {
      let endpoint = "";
      let method = "PATCH";

      switch (action) {
        case "promote":
          endpoint = `/api/admin/promote/${user.id}`;
          break;
        case "demote":
          endpoint = `/api/admin/demote/${user.id}`;
          break;
        case "delete":
          endpoint = `/api/admin/users/${user.id}`;
          method = "DELETE";
          break;
        default:
          return;
      }

      const response = await axios({ method, url: endpoint });
      setMessage({ type: "success", text: response.data.message });
      setTimeout(() => {
        onAction();
      }, 1500);
      
    } catch (err) {
      console.error(`Erro ao ${action} usuário:`, err);
      setMessage({ 
        type: "error", 
        text: err.response?.data?.error || `Erro ao executar ação.` 
      });
    } finally {
      setLoading("");
    }
  };

  const isCurrentUser = user.id.toString() === localStorage.getItem("userId");

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-gray-800 rounded-lg max-w-md w-full border border-gray-700">
        {/* Cabeçalho */}
        <div className="p-6 border-b border-gray-700">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold text-white">Gerenciar Usuário</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition duration-200"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Informações do Usuário */}
        <div className="p-6">
          <div className="flex items-center space-x-4 mb-6">
            <div className="flex-shrink-0 h-12 w-12 bg-purple-600 rounded-full flex items-center justify-center">
              <span className="text-white font-medium">
                {user.username.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h4 className="text-white font-semibold">{user.username}</h4>
              <p className="text-gray-400 text-sm">{user.email}</p>
              <p className="text-gray-500 text-xs">ID: {user.id}</p>
            </div>
          </div>

          {/* Mensagens */}
          {message.text && (
            <div className={`p-3 rounded mb-4 ${
              message.type === "success" 
                ? "bg-green-900 text-green-300 border border-green-700" 
                : "bg-red-900 text-red-300 border border-red-700"
            }`}>
              {message.text}
            </div>
          )}

          {/* Ações */}
          <div className="space-y-3">
            {user.role === 'user' ? (
              <button
                onClick={() => handleAction("promote")}
                disabled={loading || isCurrentUser}
                className="w-full py-2 px-4 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 text-white rounded transition duration-200 flex items-center justify-center"
              >
                {loading === "promote" ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Promovendo...
                  </>
                ) : (
                  `Promover para Admin`
                )}
              </button>
            ) : (
              <button
                onClick={() => handleAction("demote")}
                disabled={loading || isCurrentUser}
                className="w-full py-2 px-4 bg-orange-600 hover:bg-orange-700 disabled:bg-orange-800 text-white rounded transition duration-200 flex items-center justify-center"
              >
                {loading === "demote" ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Rebaixando...
                  </>
                ) : (
                  `Rebaixar para Usuário`
                )}
              </button>
            )}

            <button
              onClick={() => handleAction("delete")}
              disabled={loading || isCurrentUser}
              className="w-full py-2 px-4 bg-red-600 hover:bg-red-700 disabled:bg-red-800 text-white rounded transition duration-200 flex items-center justify-center"
            >
              {loading === "delete" ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Deletando...
                </>
              ) : (
                `Deletar Usuário`
              )}
            </button>
          </div>

          {/* Avisos */}
          {isCurrentUser && (
            <div className="mt-4 p-3 bg-yellow-900 border border-yellow-700 rounded text-yellow-300 text-sm">
              ⚠️ Você não pode executar ações em sua própria conta.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}