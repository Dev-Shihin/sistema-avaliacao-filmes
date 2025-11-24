import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import RatingForm from "../components/RatingForm";
import useAuth from "../hooks/useAuth";

export default function MovieDetailPage() {
  const { id } = useParams();
  const { isLogged } = useAuth();
  const [movieDetails, setMovieDetails] = useState(null);
  const [trailer, setTrailer] = useState("");
  const [cast, setCast] = useState([]);
  const [userRating, setUserRating] = useState(null);

  useEffect(() => {
    const fetchMovieDetails = async () => {
      try {
        const [movieRes, videoRes, castRes] = await Promise.all([
          fetch(`https://api.themoviedb.org/3/movie/${id}?api_key=7c572a9f5b3ba776080330d23bb76e1e&language=pt-BR`),
          fetch(`https://api.themoviedb.org/3/movie/${id}/videos?api_key=7c572a9f5b3ba776080330d23bb76e1e&language=pt-BR`),
          fetch(`https://api.themoviedb.org/3/movie/${id}/credits?api_key=7c572a9f5b3ba776080330d23bb76e1e&language=pt-BR`),
        ]);

        const [movieData, videoData, castData] = await Promise.all([
          movieRes.json(),
          videoRes.json(),
          castRes.json(),
        ]);

        setMovieDetails(movieData);
        if (videoData.results.length > 0) {
          setTrailer(videoData.results[0].key);
        }
        setCast(castData.cast);
      } catch (error) {
        console.error("Erro ao buscar detalhes:", error);
      }
    };

    fetchMovieDetails();
  }, [id]);

  const handleAddToWatchlist = () => {
    const watchlist = JSON.parse(localStorage.getItem("watchlist")) || [];
    if (!watchlist.some((m) => m.id === movieDetails.id)) {
      watchlist.push(movieDetails);
      localStorage.setItem("watchlist", JSON.stringify(watchlist));
      alert("Adicionado à lista!");
    } else {
      alert("Já está na lista!");
    }
  };

  const handleMarkAsWatched = () => {
    const watched = JSON.parse(localStorage.getItem("watched")) || [];
    if (!watched.some((m) => m.id === movieDetails.id)) {
      watched.push(movieDetails);
      localStorage.setItem("watched", JSON.stringify(watched));
      alert("Marcado como assistido!");
    } else {
      alert("Já está na lista de assistidos!");
    }
  };

  if (!movieDetails) return <div className="text-white text-center py-10">Carregando...</div>;

  return (
    <section className="min-h-screen text-white p-4 bg-gray-900">
      <div className="max-w-4xl mx-auto">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-1">
            <img
              src={`https://image.tmdb.org/t/p/w500${movieDetails.poster_path}`}
              alt={movieDetails.title}
              className="w-full rounded-lg shadow-lg"
            />
          </div>

          <div className="md:col-span-2 space-y-4">
            <h1 className="text-3xl font-bold">{movieDetails.title}</h1>
            <p className="text-gray-300">{movieDetails.overview}</p>

            <div className="flex gap-4 text-sm">
              <span><strong>Avaliação:</strong> {movieDetails.vote_average.toFixed(1)} / 10</span>
              <span><strong>Lançamento:</strong> {movieDetails.release_date}</span>
            </div>

            {cast.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold mb-2">Elenco</h2>
                <div className="flex flex-wrap gap-2">
                  {cast.slice(0, 6).map((actor) => (
                    <span key={actor.id} className="bg-gray-700 px-3 py-1 rounded text-sm">
                      {actor.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {trailer && (
              <div>
                <h2 className="text-xl font-semibold mb-2">Trailer</h2>
                <div className="aspect-video">
                  <iframe
                    className="w-full h-full rounded"
                    src={`https://www.youtube.com/embed/${trailer}`}
                    title="Trailer"
                    allowFullScreen
                  ></iframe>
                </div>
              </div>
            )}

            {isLogged && (
              <RatingForm
                tmdbId={id}
                onRatingChange={(rating) => setUserRating(rating)}
              />
            )}

            {userRating && (
              <p className="text-green-400 text-sm">
                Você avaliou com {userRating.rating} estrelas
                {userRating.comment && `: "${userRating.comment}"`}
              </p>
            )}

            <div className="flex flex-wrap gap-3 mt-6">
              <button
                onClick={handleAddToWatchlist}
                className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded"
              >
                + Lista
              </button>
              <button
                onClick={handleMarkAsWatched}
                className="bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded"
              >
                Assistido
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}