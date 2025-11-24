from flask import Blueprint
from app.controllers.user_controller import UserController
from flask_login import login_required

user_bp = Blueprint('user', __name__, url_prefix='')

@user_bp.route('/register', methods=['POST'])
def register():
    """Rota para cadastrar um novo usuário."""
    return UserController.register()

@user_bp.route('/login', methods=['POST'])
def login():
    """Rota para realizar login do usuário."""
    return UserController.login()

@user_bp.route('/logout', methods=['POST'])
@login_required
def logout():
    """Rota para realizar logout do usuário."""
    return UserController.logout()

@user_bp.route('/profile', methods=['GET'])
@login_required
def get_profile():
    """Rota para obter o perfil do usuário autenticado."""
    return UserController.get_profile()

@user_bp.route('/profile', methods=['PUT'])
@login_required
def update_profile():
    """Rota para atualizar o perfil do usuário autenticado."""
    return UserController.update_profile()

@user_bp.route('/users/<int:user_id>', methods=['DELETE'])
@login_required
@UserController.admin_required
def delete_user(user_id):
    """Rota admin para deletar um usuário por ID (requer permissão de admin)."""
    return UserController.delete_user(user_id)

@user_bp.route('/promote', methods=['PATCH'])
@login_required
@UserController.admin_required
def promote_to_admin():
    return UserController.promote_to_admin()