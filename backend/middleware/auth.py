from functools import wraps
from flask import request, jsonify
from backend.database import Database

def require_auth(f):
    """Decorator to require authentication for routes"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        # Get Authorization header
        auth_header = request.headers.get('Authorization')
        
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'error': 'Missing or invalid authorization header'}), 401
        
        # Extract token
        token = auth_header.split(' ')[1]
        
        try:
            # Verify token with Supabase
            client = Database.get_client()
            user = client.auth.get_user(token)
            
            if not user:
                return jsonify({'error': 'Invalid token'}), 401
            
            # Add user to request context
            request.user = user.user
            request.auth_token = token
            
        except Exception as e:
            return jsonify({'error': f'Authentication failed: {str(e)}'}), 401
        
        return f(*args, **kwargs)
    
    return decorated_function
