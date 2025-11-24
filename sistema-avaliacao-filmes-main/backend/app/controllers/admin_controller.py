from flask import jsonify, request
from app.models.user import User
from app.models.rating import Rating  
from app import db
from flask_login import login_required, current_user
from functools import wraps
from sqlalchemy import func

class AdminController:
    """Controlador exclusivo para operações de administrador."""
    
    # Decorator para rotas admin
    def admin_required(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            if not current_user.is_admin():
                return jsonify({"error": "Acesso negado: Permissão de administrador requerida."}), 403
            return f(*args, **kwargs)
        return decorated_function

    @staticmethod
    @login_required
    @admin_required
    def get_all_users():
        """Lista todos os usuários do sistema (apenas admin)."""
        users = User.query.all()
        return jsonify([user.to_dict() for user in users]), 200

    @staticmethod
    @login_required
    @admin_required
    def delete_user(user_id):
        """Deleta um usuário por ID (apenas admin)."""
        user_to_delete = User.query.get_or_404(user_id)
        
        if user_to_delete.id == current_user.id:
            return jsonify({"error": "Não é possível deletar a si mesmo."}), 400
        
        try:
            db.session.delete(user_to_delete)
            db.session.commit()
            return jsonify({"message": "Usuário deletado com sucesso."}), 200
        except Exception as e:
            db.session.rollback()
            return jsonify({"error": "Erro ao deletar usuário."}), 500

    @staticmethod
    @login_required
    @admin_required
    def promote_user(user_id):
        """Promove um usuário para admin por ID (apenas admin)."""
        target_user = User.query.get_or_404(user_id)
        
        if target_user.id == current_user.id:
            return jsonify({"error": "Não é possível promover a si mesmo."}), 400
        if target_user.is_admin():
            return jsonify({"error": "Usuário já é administrador."}), 400
        
        target_user.role = 'admin'
        try:
            db.session.commit()
            return jsonify({"message": f"Usuário {target_user.username} promovido a admin com sucesso."}), 200
        except Exception as e:
            db.session.rollback()
            return jsonify({"error": "Erro ao promover usuário."}), 500

    @staticmethod
    @login_required
    @admin_required  
    def demote_user(user_id):
        """Rebaixa um admin para usuário comum (apenas admin)."""
        target_user = User.query.get_or_404(user_id)
        
        if target_user.id == current_user.id:
            return jsonify({"error": "Não é possível rebaixar a si mesmo."}), 400
        if not target_user.is_admin():
            return jsonify({"error": "Usuário já é comum."}), 400
        
        target_user.role = 'user'
        try:
            db.session.commit()
            return jsonify({"message": f"Admin {target_user.username} rebaixado a usuário comum."}), 200
        except Exception as e:
            db.session.rollback()
            return jsonify({"error": "Erro ao rebaixar usuário."}), 500

    @staticmethod
    @login_required
    @admin_required
    def get_all_ratings():
        """Lista TODAS as avaliações do sistema (apenas admin)."""
        ratings = Rating.query.all()
        return jsonify([rating.to_dict() for rating in ratings]), 200

    @staticmethod
    @login_required
    @admin_required
    def delete_any_rating(rating_id):
        """Deleta QUALQUER avaliação do sistema por ID (apenas admin)."""
        rating_to_delete = Rating.query.get_or_404(rating_id)
        
        try:
            db.session.delete(rating_to_delete)
            db.session.commit()
            return jsonify({"message": "Avaliação deletada com sucesso."}), 200
        except Exception as e:
            db.session.rollback()
            return jsonify({"error": "Erro ao deletar avaliação."}), 500

    @staticmethod
    @login_required
    @admin_required
    def get_system_stats():
        """Retorna estatísticas do sistema (apenas admin)."""
        try:
            # Estatísticas de usuários
            total_users = User.query.count()
            total_admins = User.query.filter_by(role='admin').count()
            total_common_users = total_users - total_admins
            
            # Estatísticas de avaliações
            total_ratings = Rating.query.count()
            avg_rating = db.session.query(func.avg(Rating.rating)).scalar() or 0
            ratings_with_comments = Rating.query.filter(Rating.comment.isnot(None)).count()
            
            # Últimos usuários cadastrados
            recent_users = User.query.order_by(User.created_at.desc()).limit(5).all()
            
            stats = {
                "users": {
                    "total": total_users,
                    "admins": total_admins,
                    "common_users": total_common_users,
                    "recent_users": [user.to_dict() for user in recent_users]
                },
                "ratings": {
                    "total": total_ratings,
                    "average_rating": round(float(avg_rating), 2),
                    "with_comments": ratings_with_comments,
                    "percentage_with_comments": round((ratings_with_comments / total_ratings * 100) if total_ratings > 0 else 0, 2)
                },
                "system": {
                    "timestamp": db.session.query(func.now()).scalar().isoformat()
                }
            }
            
            return jsonify(stats), 200
            
        except Exception as e:
            return jsonify({"error": "Erro ao gerar estatísticas."}), 500