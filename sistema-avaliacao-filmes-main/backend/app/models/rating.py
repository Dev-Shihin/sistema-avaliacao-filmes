from app import db  
from datetime import datetime
from app.models.user import User  

class Rating(db.Model):
    """Model para avaliações de filmes (referenciados por TMDB ID)."""
    __tablename__ = 'rating'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False, index=True)  
    tmdb_id = db.Column(db.Integer, nullable=False, index=True)  
    rating = db.Column(db.Integer, nullable=False)  
    comment = db.Column(db.Text, nullable=True)  
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relacionamentos
    user = db.relationship('User', backref=db.backref('ratings', lazy='dynamic', cascade='all, delete-orphan'))

    __table_args__ = (db.UniqueConstraint('user_id', 'tmdb_id', name='unique_user_film_rating'),)

    def __repr__(self):
        return f'<Rating {self.rating} for TMDB {self.tmdb_id} by User {self.user_id}>'

    def to_dict(self):
        """Serializa pra JSON responses."""
        return {
            'id': self.id,
            'tmdb_id': self.tmdb_id,
            'rating': self.rating,
            'comment': self.comment,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }

    def validate_rating(self):
        if not 1 <= self.rating <= 5:
            raise ValueError("Rating deve ser entre 1 e 5.")