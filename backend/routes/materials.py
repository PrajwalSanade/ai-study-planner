from flask import Blueprint, request, jsonify
from backend.database import Database
from backend.middleware.auth import require_auth
from backend.services.ai_service import AIService
import logging

materials_bp = Blueprint('materials', __name__, url_prefix='/api/materials')
ai_service = AIService()
logger = logging.getLogger(__name__)

@materials_bp.route('', methods=['GET'])
@require_auth
def get_materials():
    """Get all study materials for the authenticated user"""
    try:
        client = Database.get_client()
        
        logger.info(f"Fetching materials for user: {request.user.id}")
        
        # Query with RLS automatically filtering by user
        result = client.table('study_materials') \
            .select('*') \
            .eq('user_id', request.user.id) \
            .order('created_at', desc=True) \
            .execute()
        
        materials = result.data if result.data else []
        logger.info(f"Found {len(materials)} materials for user: {request.user.id}")
        
        return jsonify({'materials': materials}), 200
        
    except Exception as e:
        logger.error(f"Error fetching materials: {str(e)}", exc_info=True)
        return jsonify({'error': str(e), 'materials': []}), 500

@materials_bp.route('/<material_id>', methods=['GET'])
@require_auth
def get_material(material_id):
    """Get a specific study material"""
    try:
        client = Database.get_client()
        
        result = client.table('study_materials') \
            .select('*') \
            .eq('id', material_id) \
            .eq('user_id', request.user.id) \
            .single() \
            .execute()
        
        if not result.data:
            return jsonify({'error': 'Material not found'}), 404
        
        return jsonify({'material': result.data}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@materials_bp.route('', methods=['POST'])
@require_auth
def create_material():
    """Create a new study material"""
    try:
        data = request.get_json()
        
        title = data.get('title')
        content = data.get('content')
        material_type = data.get('type', 'note')
        subject = data.get('subject')
        tags = data.get('tags', [])
        
        if not title or not content:
            return jsonify({'error': 'Title and content are required'}), 400
        
        client = Database.get_client()
        
        material_data = {
            'user_id': request.user.id,
            'title': title,
            'content': content,
            'type': material_type,
            'subject': subject,
            'tags': tags
        }
        
        result = client.table('study_materials').insert(material_data).execute()
        
        return jsonify({'material': result.data[0]}), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@materials_bp.route('/<material_id>', methods=['PUT'])
@require_auth
def update_material(material_id):
    """Update a study material"""
    try:
        data = request.get_json()
        client = Database.get_client()
        
        # Check if material exists and belongs to user
        existing = client.table('study_materials') \
            .select('id') \
            .eq('id', material_id) \
            .eq('user_id', request.user.id) \
            .single() \
            .execute()
        
        if not existing.data:
            return jsonify({'error': 'Material not found'}), 404
        
        update_data = {}
        if 'title' in data:
            update_data['title'] = data['title']
        if 'content' in data:
            update_data['content'] = data['content']
        if 'type' in data:
            update_data['type'] = data['type']
        if 'subject' in data:
            update_data['subject'] = data['subject']
        if 'tags' in data:
            update_data['tags'] = data['tags']
        
        result = client.table('study_materials') \
            .update(update_data) \
            .eq('id', material_id) \
            .execute()
        
        return jsonify({'material': result.data[0]}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@materials_bp.route('/<material_id>', methods=['DELETE'])
@require_auth
def delete_material(material_id):
    """Delete a study material"""
    try:
        client = Database.get_client()
        
        # Check if material exists and belongs to user
        existing = client.table('study_materials') \
            .select('id') \
            .eq('id', material_id) \
            .eq('user_id', request.user.id) \
            .single() \
            .execute()
        
        if not existing.data:
            return jsonify({'error': 'Material not found'}), 404
        
        client.table('study_materials').delete().eq('id', material_id).execute()
        
        return jsonify({'message': 'Material deleted successfully'}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@materials_bp.route('/<material_id>/summary', methods=['POST'])
@require_auth
def generate_summary(material_id):
    """Generate AI summary for a study material"""
    try:
        data = request.get_json()
        summary_type = data.get('type', 'brief')
        
        client = Database.get_client()
        
        # Get material
        material = client.table('study_materials') \
            .select('*') \
            .eq('id', material_id) \
            .eq('user_id', request.user.id) \
            .single() \
            .execute()
        
        if not material.data:
            return jsonify({'error': 'Material not found'}), 404
        
        # Generate summary using AI
        summary_result = ai_service.generate_summary(
            material.data['content'],
            summary_type
        )
        
        # Save summary to database
        summary_data = {
            'material_id': material_id,
            'user_id': request.user.id,
            'summary_text': summary_result['summary'],
            'summary_type': summary_type
        }
        
        result = client.table('summaries').insert(summary_data).execute()
        
        return jsonify({
            'summary': result.data[0],
            'tokens_used': summary_result['tokens_used']
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@materials_bp.route('/<material_id>/quiz', methods=['POST'])
@require_auth
def generate_quiz(material_id):
    """Generate AI quiz for a study material"""
    try:
        data = request.get_json()
        num_questions = data.get('num_questions', 5)
        difficulty = data.get('difficulty', 'medium')
        
        client = Database.get_client()
        
        # Get material
        material = client.table('study_materials') \
            .select('*') \
            .eq('id', material_id) \
            .eq('user_id', request.user.id) \
            .single() \
            .execute()
        
        if not material.data:
            return jsonify({'error': 'Material not found'}), 404
        
        # Generate quiz using AI
        quiz_result = ai_service.generate_quiz(
            material.data['content'],
            num_questions,
            difficulty
        )
        
        # Save quiz to database
        quiz_data = {
            'material_id': material_id,
            'user_id': request.user.id,
            'title': f"Quiz: {material.data['title']}",
            'questions': quiz_result['questions'],
            'difficulty': difficulty
        }
        
        result = client.table('quizzes').insert(quiz_data).execute()
        
        return jsonify({
            'quiz': result.data[0],
            'tokens_used': quiz_result['tokens_used']
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@materials_bp.route('/<material_id>/flashcards', methods=['POST'])
@require_auth
def generate_flashcards(material_id):
    """Generate AI flashcards for a study material"""
    try:
        data = request.get_json()
        num_cards = data.get('num_cards', 10)
        
        client = Database.get_client()
        
        # Get material
        material = client.table('study_materials') \
            .select('*') \
            .eq('id', material_id) \
            .eq('user_id', request.user.id) \
            .single() \
            .execute()
        
        if not material.data:
            return jsonify({'error': 'Material not found'}), 404
        
        # Generate flashcards using AI
        flashcards_result = ai_service.generate_flashcards(
            material.data['content'],
            num_cards
        )
        
        # Save flashcards to database
        flashcard_records = []
        for card in flashcards_result['flashcards']:
            flashcard_records.append({
                'material_id': material_id,
                'user_id': request.user.id,
                'front': card['front'],
                'back': card['back']
            })
        
        result = client.table('flashcards').insert(flashcard_records).execute()
        
        return jsonify({
            'flashcards': result.data,
            'total': len(result.data),
            'tokens_used': flashcards_result['tokens_used']
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
