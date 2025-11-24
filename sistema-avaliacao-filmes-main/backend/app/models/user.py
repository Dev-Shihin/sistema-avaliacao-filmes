from app import db
from flask_login import UserMixin
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime

class User(db.Model, UserMixin):
    """Modelo que representa um usuário do sistema de avaliação de filmes."""
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(150), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    role = db.Column(db.String(20), nullable=False, default='user') 

    def set_password(self, password):
        """Gera o hash da senha e armazena (segurança com bcrypt via Werkzeug)."""
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        """Verifica se a senha fornecida corresponde ao hash armazenado."""
        return check_password_hash(self.password_hash, password)
    
    def update_profile(self, data):
        """Atualiza campos do perfil do usuário username, email."""
        if 'username' in data:
            self.username = data['username']
        if 'email' in data:
            existing = User.query.filter_by(email=data['email']).first()
            if existing and existing.id != self.id:
                raise ValueError("Email já em uso.")
            self.email = data['email']
        db.session.commit()

    def is_admin(self):
        """Verifica se o usuário é administrador."""
        return self.role == 'admin'

    def to_dict(self):
        """Converte o modelo para um dicionário"""
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'created_at': self.created_at.isoformat(),
            'role': self.role  
        }

    def __repr__(self):
        return f'<User {self.username}>'