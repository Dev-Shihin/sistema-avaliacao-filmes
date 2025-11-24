from flask import Blueprint
from app.controllers.admin_controller import AdminController
from flask_login import login_required

admin_bp = Blueprint('admin', __name__, url_prefix='/admin')

# Rotas de usuários
@admin_bp.route('/users', methods=['GET'])
@login_required
@AdminController.admin_required
def get_all_users():
    """Rota admin: Lista todos os usuários do sistema."""
    return AdminController.get_all_users()

@admin_bp.route('/users/<int:user_id>', methods=['DELETE'])
@login_required
@AdminController.admin_required
def delete_user(user_id):
    """Rota admin: Deleta um usuário por ID."""
    return AdminController.delete_user(user_id)

@admin_bp.route('/promote/<int:user_id>', methods=['PATCH'])
@login_required
@AdminController.admin_required
def promote_user(user_id):
    """Rota admin: Promove usuário para admin por ID."""
    return AdminController.promote_user(user_id)

@admin_bp.route('/demote/<int:user_id>', methods=['PATCH'])  
@login_required
@AdminController.admin_required
def demote_user(user_id):
    """Rota admin: Rebaixa admin para usuário comum."""
    return AdminController.demote_user(user_id)

@admin_bp.route('/ratings', methods=['GET'])
@login_required
@AdminController.admin_required
def get_all_ratings():
    """Rota admin: Lista TODAS as avaliações do sistema."""
    return AdminController.get_all_ratings()

@admin_bp.route('/ratings/<int:rating_id>', methods=['DELETE'])
@login_required
@AdminController.admin_required
def delete_any_rating(rating_id):
    """Rota admin: Deleta QUALQUER avaliação do sistema."""
    return AdminController.delete_any_rating(rating_id)

@admin_bp.route('/stats', methods=['GET'])
@login_required
@AdminController.admin_required
def get_system_stats():
    """Rota admin: Estatísticas completas do sistema."""
    return AdminController.get_system_stats()