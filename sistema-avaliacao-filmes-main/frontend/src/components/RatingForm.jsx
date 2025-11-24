import { useState, useEffect } from "react";
import axios from "../config/axios"; 
import useAuth from "../hooks/useAuth";

export default function RatingForm({ tmdbId, onRatingChange }) {
  const { isLogged, userId } = useAuth();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [existingRating, setExistingRating] = useState(null);

  useEffect(() => {
    const fetchMyRating = async () => {
      if (!isLogged || !userId) return;
      try {
        console.log("🔍 Buscando avaliações...");
        const res = await axios.get("/api/ratings");
        console.log(" Avaliações recebidas:", res.data);
        
        const myRatings = res.data;
        const myRating = myRatings.find(r => r.tmdb_id === parseInt(tmdbId));
        
        if (myRating) {
          setExistingRating(myRating);
          setRating(myRating.rating);
          setComment(myRating.comment || "");
        }
      } catch (err) {
        console.error("Erro ao carregar avaliação:", err.response?.status, err.response?.data);
        if (err.response?.status === 401) {
          console.warn("Usuário não autenticado. Cookie de sessão pode ter expirado.");
        }
      }
    };

    fetchMyRating();
  }, [tmdbId, isLogged, userId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isLogged) {
      alert("Faça login para avaliar!");
      return;
    }
    if (rating < 1 || rating > 5) {
      alert("Selecione de 1 a 5 estrelas");
      return;
    }

    setLoading(true);
    try {
      const payload = { rating, comment: comment.trim() };

      console.log("Enviando avaliação:", payload);
      
      const response = await axios.post(`/api/ratings/${tmdbId}`, payload);

      console.log("Avaliação enviada:", response.data);

      const newRating = { 
        tmdb_id: parseInt(tmdbId), 
        rating, 
        comment: comment.trim() 
      };
      setExistingRating(newRating);
      onRatingChange?.(newRating);

      alert(existingRating ? "Avaliação atualizada!" : "Avaliação enviada!");
    } catch (err) {
      console.error("❌ Erro ao enviar:", err.response?.status, err.response?.data);
      if (err.response?.status === 401) {
        alert("Sessão expirada. Faça login novamente.");
      } else {
        alert(err.response?.data?.error || "Erro ao enviar avaliação");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Tem certeza que quer remover sua avaliação?")) return;

    setLoading(true);
    try {
      await axios.delete(`/api/ratings/${tmdbId}`); 
      
      setExistingRating(null);
      setRating(0);
      setComment("");
      onRatingChange?.(null);
      alert("Avaliação removida!");
    } catch (err) {
      console.error("❌ Erro ao remover:", err);
      alert("Erro ao remover avaliação");
    } finally {
      setLoading(false);
    }
  };

  if (!isLogged) return null;

  return (
    <div className="mt-6 p-4 bg-gray-700 rounded-lg">
      <h3 className="text-lg font-semibold mb-3">
        {existingRating ? "Sua Avaliação" : "Avalie este filme"}
      </h3>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              className={`text-2xl transition ${
                star <= rating ? "text-yellow-400" : "text-gray-500"
              } hover:text-yellow-400`}
              disabled={loading}
            >
              ★
            </button>
          ))}
          <span className="ml-2 text-sm text-gray-300">
            {rating > 0 ? `${rating}/5` : "Selecione"}
          </span>
        </div>

        <textarea
          placeholder="Adicione um comentário (opcional)"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full p-2 bg-gray-800 text-white rounded border border-gray-600 focus:outline-none focus:border-blue-500"
          rows="2"
          disabled={loading}
        />

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading || rating === 0}
            className="bg-blue-600 hover:bg-blue-700 text-white py-1 px-3 rounded text-sm disabled:opacity-50"
          >
            {loading ? "Enviando..." : existingRating ? "Atualizar" : "Enviar"}
          </button>

          {existingRating && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="bg-red-600 hover:bg-red-700 text-white py-1 px-3 rounded text-sm"
            >
              Remover
            </button>
          )}
        </div>
      </form>
    </div>
  );
}