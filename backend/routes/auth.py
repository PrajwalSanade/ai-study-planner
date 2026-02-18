from flask import Blueprint, request, jsonify
from backend.database import Database
import logging

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')
logger = logging.getLogger(__name__)

@auth_bp.route('/signup', methods=['POST'])
def signup():
    """Register a new user"""
    try:
        data = request.get_json()
        email = data.get('email')
        password = data.get('password')
        full_name = data.get('full_name', '')
        
        if not email or not password:
            return jsonify({'error': 'Email and password are required'}), 400
        
        logger.info(f"Signup attempt for email: {email}")
        
        # Create user with Supabase Auth
        client = Database.get_client()
        auth_response = client.auth.sign_up({
            'email': email,
            'password': password,
            'options': {
                'data': {
                    'full_name': full_name
                }
            }
        })
        
        if not auth_response.user:
            logger.error(f"Failed to create user for email: {email}")
            return jsonify({'error': 'Failed to create user'}), 400
        
        logger.info(f"User created successfully: {auth_response.user.id}")
        
        # Create user profile in users table
        user_data = {
            'id': auth_response.user.id,
            'email': email,
            'full_name': full_name
        }
        
        try:
            client.table('users').insert(user_data).execute()
            logger.info(f"User profile created in database: {auth_response.user.id}")
        except Exception as db_error:
            logger.warning(f"Failed to create user profile in database: {db_error}")
            # Continue anyway as auth user was created
        
        return jsonify({
            'user': {
                'id': auth_response.user.id,
                'email': auth_response.user.email,
                'full_name': full_name
            },
            'session': {
                'access_token': auth_response.session.access_token,
                'refresh_token': auth_response.session.refresh_token
            }
        }), 201
        
    except Exception as e:
        logger.error(f"Signup error: {str(e)}", exc_info=True)
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    """Login user"""
    try:
        data = request.get_json()
        email = data.get('email')
        password = data.get('password')
        
        if not email or not password:
            return jsonify({'error': 'Email and password are required'}), 400
        
        logger.info(f"Login attempt for email: {email}")
        
        # Sign in with Supabase Auth
        client = Database.get_client()
        auth_response = client.auth.sign_in_with_password({
            'email': email,
            'password': password
        })
        
        if not auth_response.user:
            logger.warning(f"Invalid credentials for email: {email}")
            return jsonify({'error': 'Invalid credentials'}), 401
        
        logger.info(f"User logged in successfully: {auth_response.user.id}")
        
        # Get user profile
        user_data = {
            'id': auth_response.user.id,
            'email': auth_response.user.email,
            'full_name': auth_response.user.user_metadata.get('full_name', '')
        }
        
        try:
            user_profile = client.table('users').select('*').eq('id', auth_response.user.id).execute()
            if user_profile.data:
                user_data = user_profile.data[0]
                logger.info(f"User profile loaded from database: {auth_response.user.id}")
        except Exception as db_error:
            logger.warning(f"Failed to load user profile from database: {db_error}")
            # Continue with metadata
        
        return jsonify({
            'user': user_data,
            'session': {
                'access_token': auth_response.session.access_token,
                'refresh_token': auth_response.session.refresh_token
            }
        }), 200
        
    except Exception as e:
        logger.error(f"Login error: {str(e)}", exc_info=True)
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/logout', methods=['POST'])
def logout():
    """Logout user"""
    try:
        auth_header = request.headers.get('Authorization')
        
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.split(' ')[1]
            client = Database.get_client()
            try:
                client.auth.sign_out()
                logger.info("User logged out successfully")
            except Exception as e:
                logger.warning(f"Logout error (non-critical): {e}")
        
        return jsonify({'message': 'Logged out successfully'}), 200
        
    except Exception as e:
        logger.error(f"Logout error: {str(e)}", exc_info=True)
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/me', methods=['GET'])
def get_current_user():
    """Get current user profile"""
    try:
        auth_header = request.headers.get('Authorization')
        
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'error': 'Missing authorization header'}), 401
        
        token = auth_header.split(' ')[1]
        client = Database.get_client()
        user_response = client.auth.get_user(token)
        
        if not user_response or not user_response.user:
            logger.warning("Invalid token provided")
            return jsonify({'error': 'Invalid token'}), 401
        
        user = user_response.user
        logger.info(f"Current user retrieved: {user.id}")
        
        # Get user profile from database
        user_data = {
            'id': user.id,
            'email': user.email,
            'full_name': user.user_metadata.get('full_name', '')
        }
        
        try:
            user_profile = client.table('users').select('*').eq('id', user.id).execute()
            if user_profile.data:
                user_data = user_profile.data[0]
        except Exception as db_error:
            logger.warning(f"Failed to load user profile from database: {db_error}")
            # Continue with metadata
        
        return jsonify({'user': user_data}), 200
        
    except Exception as e:
        logger.error(f"Get current user error: {str(e)}", exc_info=True)
        return jsonify({'error': str(e)}), 500
