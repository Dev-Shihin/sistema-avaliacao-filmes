from flask import Blueprint, request 
from flask_login import login_required
from app.controllers.rating_controller import RatingController  

rating_bp = Blueprint('rating', __name__, url_prefix='/ratings')

@rating_bp.route('/<int:tmdb_id>', methods=['POST'])
@login_required
def submit_rating(tmdb_id):
    return RatingController.submit_rating(tmdb_id)

@rating_bp.route('', methods=['GET'])
@login_required
def get_my_ratings():
    return RatingController.get_my_ratings()

@rating_bp.route('/<int:tmdb_id>', methods=['DELETE'])
@login_required
def delete_rating(tmdb_id):
    return RatingController.delete_rating(tmdb_id)