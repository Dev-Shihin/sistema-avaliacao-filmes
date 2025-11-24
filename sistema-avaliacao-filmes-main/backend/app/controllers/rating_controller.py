from flask import jsonify, request
from flask_login import login_required, current_user
from app.models.rating import Rating
from app import db

class RatingController:
    """Controlador para operações de avaliações de filmes."""

    @staticmethod
    @login_required
    def submit_rating(tmdb_id):
        """Cria ou atualiza avaliação para um TMDB ID."""
        data = request.get_json()
        if not data or 'rating' not in data or not isinstance(data['rating'], int):
            return jsonify({"error": "Rating (1-5) é obrigatório."}), 400
        
        rating_value = data['rating']
        comment = data.get('comment', '').strip()

        if not 1 <= rating_value <= 5:
            return jsonify({"error": "Rating deve ser entre 1 e 5."}), 400

        # Busca ou cria
        rating = Rating.query.filter_by(user_id=current_user.id, tmdb_id=tmdb_id).first()
        if rating:
            # Update
            rating.rating = rating_value
            rating.comment = comment
            message = "Avaliação atualizada com sucesso."
        else:
            # Create
            rating = Rating(user_id=current_user.id, tmdb_id=tmdb_id, rating=rating_value, comment=comment)
            db.session.add(rating)
            message = "Avaliação enviada com sucesso."

        try:
            db.session.commit()
            return jsonify({"message": message, "rating": rating.to_dict()}), 200
        except Exception as e:
            db.session.rollback()
            return jsonify({"error": str(e)}), 500

    @staticmethod
    @login_required
    def get_my_ratings():
        """Retorna todas avaliações do usuário logado."""
        ratings = Rating.query.filter_by(user_id=current_user.id).all()
        return jsonify([r.to_dict() for r in ratings]), 200

    @staticmethod
    @login_required
    def delete_rating(tmdb_id):
        """Deleta avaliação por TMDB ID."""
        rating = Rating.query.filter_by(user_id=current_user.id, tmdb_id=tmdb_id).first_or_404()
        try:
            db.session.delete(rating)
            db.session.commit()
            return jsonify({"message": "Avaliação deletada com sucesso."}), 200
        except Exception as e:
            db.session.rollback()
            return jsonify({"error": str(e)}), 500