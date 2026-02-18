from flask import Blueprint, request, jsonify
from backend.database import Database
from backend.middleware.auth import require_auth
from datetime import datetime, timedelta
import logging

progress_bp = Blueprint('progress', __name__, url_prefix='/api/progress')
logger = logging.getLogger(__name__)

@progress_bp.route('/sessions', methods=['POST'])
@require_auth
def log_study_session():
    """Log a study session"""
    try:
        data = request.get_json()
        
        material_id = data.get('material_id')
        duration_minutes = data.get('duration_minutes')
        notes = data.get('notes', '')
        
        if not material_id or not duration_minutes:
            return jsonify({'error': 'Material ID and duration are required'}), 400
        
        client = Database.get_client()
        
        session_data = {
            'user_id': request.user.id,
            'material_id': material_id,
            'duration_minutes': duration_minutes,
            'notes': notes
        }
        
        result = client.table('study_sessions').insert(session_data).execute()
        
        return jsonify({'session': result.data[0]}), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@progress_bp.route('/sessions', methods=['GET'])
@require_auth
def get_study_sessions():
    """Get study sessions for the authenticated user"""
    try:
        client = Database.get_client()
        
        # Optional filters
        material_id = request.args.get('material_id')
        days = request.args.get('days', type=int)
        
        query = client.table('study_sessions') \
            .select('*, study_materials(title, subject)') \
            .eq('user_id', request.user.id)
        
        if material_id:
            query = query.eq('material_id', material_id)
        
        if days:
            cutoff_date = (datetime.now() - timedelta(days=days)).isoformat()
            query = query.gte('created_at', cutoff_date)
        
        result = query.order('created_at', desc=True).execute()
        
        return jsonify({'sessions': result.data}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@progress_bp.route('/stats', methods=['GET'])
@require_auth
def get_study_stats():
    """Get study statistics for the authenticated user"""
    try:
        client = Database.get_client()
        days = request.args.get('days', 30, type=int)
        
        logger.info(f"Fetching stats for user: {request.user.id}, days: {days}")
        
        cutoff_date = (datetime.now() - timedelta(days=days)).isoformat()
        
        # Initialize default stats
        stats = {
            'total_study_time_minutes': 0,
            'total_sessions': 0,
            'avg_session_duration': 0,
            'total_materials': 0,
            'total_quizzes_taken': 0,
            'avg_quiz_score': 0,
            'period_days': days
        }
        
        try:
            # Get study sessions
            sessions = client.table('study_sessions') \
                .select('*') \
                .eq('user_id', request.user.id) \
                .gte('created_at', cutoff_date) \
                .execute()
            
            if sessions.data:
                stats['total_study_time_minutes'] = sum(session.get('duration_minutes', 0) for session in sessions.data)
                stats['total_sessions'] = len(sessions.data)
                if stats['total_sessions'] > 0:
                    stats['avg_session_duration'] = stats['total_study_time_minutes'] / stats['total_sessions']
        except Exception as e:
            logger.warning(f"Failed to fetch study sessions: {e}")
        
        try:
            # Get quiz attempts
            quiz_attempts = client.table('quiz_attempts') \
                .select('*') \
                .eq('user_id', request.user.id) \
                .gte('created_at', cutoff_date) \
                .execute()
            
            if quiz_attempts.data:
                quiz_scores = [attempt.get('score', 0) for attempt in quiz_attempts.data]
                stats['total_quizzes_taken'] = len(quiz_attempts.data)
                if quiz_scores:
                    stats['avg_quiz_score'] = sum(quiz_scores) / len(quiz_scores)
        except Exception as e:
            logger.warning(f"Failed to fetch quiz attempts: {e}")
        
        try:
            # Get materials count
            materials = client.table('study_materials') \
                .select('id', count='exact') \
                .eq('user_id', request.user.id) \
                .execute()
            
            stats['total_materials'] = materials.count if materials.count else 0
        except Exception as e:
            logger.warning(f"Failed to fetch materials count: {e}")
        
        logger.info(f"Stats retrieved successfully for user: {request.user.id}")
        return jsonify({'stats': stats}), 200
        
    except Exception as e:
        logger.error(f"Error fetching stats: {str(e)}", exc_info=True)
        # Return default stats instead of error
        return jsonify({
            'stats': {
                'total_study_time_minutes': 0,
                'total_sessions': 0,
                'avg_session_duration': 0,
                'total_materials': 0,
                'total_quizzes_taken': 0,
                'avg_quiz_score': 0,
                'period_days': 30
            }
        }), 200

@progress_bp.route('/goals', methods=['POST'])
@require_auth
def create_goal():
    """Create a study goal"""
    try:
        data = request.get_json()
        
        title = data.get('title')
        description = data.get('description', '')
        target_date = data.get('target_date')
        goal_type = data.get('type', 'general')
        target_value = data.get('target_value')
        
        if not title:
            return jsonify({'error': 'Title is required'}), 400
        
        client = Database.get_client()
        
        goal_data = {
            'user_id': request.user.id,
            'title': title,
            'description': description,
            'target_date': target_date,
            'type': goal_type,
            'target_value': target_value,
            'current_value': 0
        }
        
        result = client.table('study_goals').insert(goal_data).execute()
        
        return jsonify({'goal': result.data[0]}), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@progress_bp.route('/goals', methods=['GET'])
@require_auth
def get_goals():
    """Get study goals for the authenticated user"""
    try:
        client = Database.get_client()
        
        status = request.args.get('status')
        
        query = client.table('study_goals') \
            .select('*') \
            .eq('user_id', request.user.id)
        
        if status:
            query = query.eq('status', status)
        
        result = query.order('created_at', desc=True).execute()
        
        return jsonify({'goals': result.data}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@progress_bp.route('/goals/<goal_id>', methods=['PUT'])
@require_auth
def update_goal(goal_id):
    """Update a study goal"""
    try:
        data = request.get_json()
        client = Database.get_client()
        
        # Check if goal exists and belongs to user
        existing = client.table('study_goals') \
            .select('id') \
            .eq('id', goal_id) \
            .eq('user_id', request.user.id) \
            .single() \
            .execute()
        
        if not existing.data:
            return jsonify({'error': 'Goal not found'}), 404
        
        update_data = {}
        if 'title' in data:
            update_data['title'] = data['title']
        if 'description' in data:
            update_data['description'] = data['description']
        if 'status' in data:
            update_data['status'] = data['status']
        if 'current_value' in data:
            update_data['current_value'] = data['current_value']
        if 'target_value' in data:
            update_data['target_value'] = data['target_value']
        
        result = client.table('study_goals') \
            .update(update_data) \
            .eq('id', goal_id) \
            .execute()
        
        return jsonify({'goal': result.data[0]}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@progress_bp.route('/quizzes/<quiz_id>/attempt', methods=['POST'])
@require_auth
def submit_quiz_attempt(quiz_id):
    """Submit a quiz attempt"""
    try:
        data = request.get_json()
        answers = data.get('answers', {})
        
        client = Database.get_client()
        
        # Get quiz
        quiz = client.table('quizzes') \
            .select('*') \
            .eq('id', quiz_id) \
            .single() \
            .execute()
        
        if not quiz.data:
            return jsonify({'error': 'Quiz not found'}), 404
        
        # Calculate score
        questions = quiz.data['questions']
        correct_count = 0
        total_questions = len(questions)
        
        for i, question in enumerate(questions):
            user_answer = answers.get(str(i))
            if user_answer == question['correct_answer']:
                correct_count += 1
        
        score = (correct_count / total_questions * 100) if total_questions > 0 else 0
        
        # Save attempt
        attempt_data = {
            'quiz_id': quiz_id,
            'user_id': request.user.id,
            'answers': answers,
            'score': score,
            'completed': True
        }
        
        result = client.table('quiz_attempts').insert(attempt_data).execute()
        
        return jsonify({
            'attempt': result.data[0],
            'score': score,
            'correct': correct_count,
            'total': total_questions
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
