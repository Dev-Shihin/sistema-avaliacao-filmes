from flask import jsonify, request
from app.models.user import User
from app import db
from flask_login import login_user, logout_user, login_required, current_user
from functools import wraps

class UserController:
    """Controlador para operações de usuários no sistema de avaliação de filmes."""

    @staticmethod
    def register():
        """Registra um novo usuário via JSON."""
        data = request.get_json()
        
        required_fields = ['username', 'email', 'password']
        if not data or not all(field in data for field in required_fields):
            return jsonify({"error": "Username, email e senha são obrigatórios."}), 400
        
        if 'role' in data:
            return jsonify({"error": "Não permitido setar role no cadastro."}), 400
        
        if User.query.filter_by(email=data['email']).first():
            return jsonify({"error": "Email já em uso."}), 400
        
        if User.query.filter_by(username=data['username']).first():
            return jsonify({"error": "Username já em uso."}), 400
        
        new_user = User(username=data['username'], email=data['email'])
        new_user.set_password(data['password'])
        
        try:
            db.session.add(new_user)
            db.session.commit()
            return jsonify({"message": "Cadastro realizado com sucesso."}), 201
        except Exception as e:
            db.session.rollback()
            return jsonify({"error": str(e)}), 500

    @staticmethod
    def login():
        """Realiza login e gerencia sessão via Flask-Login."""
        data = request.get_json()
        
        if not data or 'email' not in data or 'password' not in data:
            return jsonify({"error": "Email e senha são obrigatórios."}), 400

        user = User.query.filter_by(email=data['email']).first()
        
        if user and user.check_password(data['password']):
            login_user(user)
            return jsonify({"message": "Login bem-sucedido.", "user": user.to_dict()}), 200
        
        return jsonify({"error": "Credenciais inválidas."}), 401

    @staticmethod
    @login_required
    def logout():
        """Realiza logout da sessão."""
        logout_user()
        return jsonify({"message": "Logout bem-sucedido."}), 200

    @staticmethod
    @login_required
    def get_profile():
        """Retorna perfil do usuário logado."""
        return jsonify(current_user.to_dict()), 200
    
    @staticmethod
    @login_required
    def update_profile():
        """Atualiza o perfil do usuário autenticado."""
        data = request.get_json()
        if not data:
            return jsonify({"error": "Dados inválidos."}), 400
        
        try:
            current_user.update_profile(data)
            return jsonify({"message": "Perfil atualizado com sucesso.", "user": current_user.to_dict()}), 200
        except ValueError as e:
            return jsonify({"error": str(e)}), 400
        except Exception as e:
            db.session.rollback()
            return jsonify({"error": "Erro ao atualizar perfil."}), 500

    # Decorator para rotas admin
    def admin_required(f):
        """Decorator para rotas exclusivas de admin"""
        @wraps(f)
        def decorated_function(*args, **kwargs):
            if not current_user.is_admin():
                return jsonify({"error": "Acesso negado: Permissão de administrador requerida."}), 403
            return f(*args, **kwargs)
        return decorated_function

    @staticmethod
    @login_required
    @admin_required
    def delete_user(user_id):
        """Exemplo de ação admin: Deletar um usuário por ID."""
        user_to_delete = User.query.get_or_404(user_id)
        if user_to_delete.id == current_user.id:
            return jsonify({"error": "Não é possível deletar a si mesmo."}), 400
        if user_to_delete.is_admin():
            return jsonify({"error": "Não é possível deletar outro administrador."}), 400
        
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
    def promote_to_admin():
        """Promove via JSON body: {'target_id': 5} ou {'email': 'target@example.com'}."""
        data = request.get_json()
        if not data:
            return jsonify({"error": "Body JSON requerido com target_id ou email."}), 400
        
        if 'target_id' in data:
            target_user = User.query.get_or_404(data['target_id'])
        elif 'email' in data:
            target_user = User.query.filter_by(email=data['email']).first_or_404()
        else:
            return jsonify({"error": "Forneça target_id ou email."}), 400
        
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