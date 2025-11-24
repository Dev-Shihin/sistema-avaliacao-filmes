from flask import Blueprint
from app.routes.user_routes import user_bp
from app.routes.rating_routes import rating_bp  
from app.routes.admin_routes import admin_bp

def register_routes(app):
    """Registra todos os Blueprints na aplicação Flask."""
    app.register_blueprint(user_bp, url_prefix='/api/users')
    app.register_blueprint(rating_bp, url_prefix='/api/ratings')  
    app.register_blueprint(admin_bp, url_prefix='/api/admin')