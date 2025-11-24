from flask import Flask, request
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_login import LoginManager
from flask_cors import CORS
from app.config import Config

db = SQLAlchemy()
migrate = Migrate()
login_manager = LoginManager()

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Remove barras duplicadas
    app.url_map.strict_slashes = False

    # ===== CORS =====
    CORS(
        app,
        origins=[
            "http://localhost:5173",
            "http://127.0.0.1:5173"
        ],
        supports_credentials=True,
        allow_headers=["Content-Type", "Authorization"],
        methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
        expose_headers=["Set-Cookie"],
        max_age=3600
    )

    # Inicializa extensões
    db.init_app(app)
    migrate.init_app(app, db)
    login_manager.init_app(app)

    login_manager.login_view = None
    login_manager.session_protection = None

    from app.models.user import User
    from app.models.rating import Rating

    @login_manager.user_loader
    def load_user(user_id):
        user = User.query.get(int(user_id))
        if user:
            print(f" User loaded: {user.username} (ID: {user_id})")
        else:
            print(f" User NOT found for ID: {user_id}")
        return user

    @login_manager.unauthorized_handler
    def unauthorized():
        from flask import jsonify
        print(" Unauthorized access attempt")
        return jsonify({"error": "Não autenticado. Faça login."}), 401

    # ===== MIDDLEWARE DE DEBUG =====
    @app.before_request
    def log_request_info():
        print(f"\n{'='*60}")
        print(f" {request.method} {request.path}")
        print(f" Origin: {request.headers.get('Origin')}")
        print(f" Cookies recebidos: {dict(request.cookies)}")
        
        from flask import session
        print(f" Session data: {dict(session)}")
        print(f" Session keys: {list(session.keys())}")
        print(f"{'='*60}\n")

    @app.after_request
    def after_request(response):
        origin = request.headers.get('Origin')
        if origin in ['http://localhost:5173', 'http://127.0.0.1:5173']:
            response.headers['Access-Control-Allow-Origin'] = origin
            response.headers['Access-Control-Allow-Credentials'] = 'true'
            response.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, PATCH, OPTIONS'
            response.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
        
        set_cookie = response.headers.get('Set-Cookie')
        if set_cookie:
            print(f" Set-Cookie: {set_cookie[:100]}...")
        return response

    # Registra blueprints
    from app.routes import register_routes
    register_routes(app)

    @app.route('/')
    def home():
        return "Bem-vindo ao Sistema de Avaliação de Filmes"

    return app