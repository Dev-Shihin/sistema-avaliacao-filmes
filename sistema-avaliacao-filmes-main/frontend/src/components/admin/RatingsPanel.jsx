import { useState } from "react";
import axios from "../../config/axios";

export default function RatingsPanel({ ratings, onRatingsUpdate }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleDeleteRating = async (ratingId) => {
    if (!window.confirm("Tem certeza que deseja deletar esta avaliação?")) {
      return;
    }

    try {
      setLoading(true);
      await axios.delete(`/api/admin/ratings/${ratingId}`);
      onRatingsUpdate(); // Recarregar a lista
    } catch (err) {
      console.error("Erro ao deletar avaliação:", err);
      setError("Erro ao deletar avaliação.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg border border-gray-700">
      {/* Cabeçalho */}
      <div className="p-6 border-b border-gray-700">
        <h2 className="text-xl font-bold text-white">Todas as Avaliações</h2>
        <p className="text-gray-400 text-sm mt-1">
          {ratings?.length || 0} avaliações no sistema
        </p>
      </div>

      {/* Conteúdo */}
      <div className="p-6">
        {error && (
          <div className="bg-red-900 border border-red-700 text-red-300 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {!ratings ? (
          <div className="text-center text-gray-400 py-8">Carregando avaliações...</div>
        ) : ratings.length === 0 ? (
          <div className="text-center text-gray-400 py-8">
            Nenhuma avaliação encontrada no sistema.
          </div>
        ) : (
          <div className="space-y-4">
            {ratings.map((rating) => (
              <div
                key={rating.id}
                className="bg-gray-750 rounded-lg p-4 border border-gray-600 hover:border-gray-500 transition duration-200"
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-3 sm:space-y-0">
                  {/* Informações da Avaliação */}
                  <div className="flex-1">
                    <div className="flex items-center space-x-4 mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-yellow-400 text-lg">⭐</span>
                        <span className="text-white font-semibold">
                          {rating.rating}/5
                        </span>
                      </div>
                      <div className="text-gray-400 text-sm">
                        Filme ID: {rating.tmdb_id}
                      </div>
                      <div className="text-gray-500 text-xs">
                        {new Date(rating.created_at).toLocaleDateString('pt-BR')}
                      </div>
                    </div>
                    
                    {rating.comment && (
                      <div className="mt-2">
                        <p className="text-gray-300 text-sm">
                          "{rating.comment}"
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Ações */}
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleDeleteRating(rating.id)}
                      disabled={loading}
                      className="px-3 py-1 bg-red-600 hover:bg-red-700 disabled:bg-red-800 text-white text-sm rounded transition duration-200"
                    >
                      {loading ? "Deletando..." : "Deletar"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}