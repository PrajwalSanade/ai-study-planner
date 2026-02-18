import openai
from backend.config import Config
import json

class AIService:
    """Service for AI-powered features using OpenAI"""
    
    def __init__(self):
        openai.api_key = Config.OPENAI_API_KEY
    
    def generate_summary(self, content: str, summary_type: str = 'brief') -> dict:
        """Generate a summary of study material content"""
        
        prompts = {
            'brief': 'Provide a brief summary (2-3 paragraphs) of the following content:',
            'detailed': 'Provide a detailed summary with key points and main concepts from:',
            'bullet_points': 'Summarize the following content as bullet points, highlighting key concepts:'
        }
        
        prompt = prompts.get(summary_type, prompts['brief'])
        
        try:
            response = openai.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "You are a helpful study assistant that creates clear, concise summaries."},
                    {"role": "user", "content": f"{prompt}\n\n{content}"}
                ],
                temperature=0.7,
                max_tokens=1000
            )
            
            summary_text = response.choices[0].message.content
            
            return {
                'summary': summary_text,
                'type': summary_type,
                'tokens_used': response.usage.total_tokens
            }
            
        except Exception as e:
            raise Exception(f"Failed to generate summary: {str(e)}")
    
    def generate_quiz(self, content: str, num_questions: int = 5, difficulty: str = 'medium') -> dict:
        """Generate quiz questions from study material content"""
        
        difficulty_prompts = {
            'easy': 'basic recall and understanding',
            'medium': 'application and analysis',
            'hard': 'synthesis and evaluation'
        }
        
        difficulty_desc = difficulty_prompts.get(difficulty, difficulty_prompts['medium'])
        
        prompt = f"""Generate {num_questions} multiple-choice quiz questions based on the following content. 
The questions should test {difficulty_desc}.

For each question, provide:
1. The question text
2. Four options (A, B, C, D)
3. The correct answer (letter only)
4. A brief explanation

Format your response as a JSON array with this structure:
[
  {{
    "question": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correct_answer": "A",
    "explanation": "Brief explanation of why this is correct"
  }}
]

Content:
{content}
"""
        
        try:
            response = openai.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "You are a helpful study assistant that creates effective quiz questions. Always respond with valid JSON only."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.8,
                max_tokens=2000
            )
            
            quiz_text = response.choices[0].message.content
            
            # Parse JSON response
            try:
                questions = json.loads(quiz_text)
            except json.JSONDecodeError:
                # Try to extract JSON from markdown code blocks
                if '```json' in quiz_text:
                    quiz_text = quiz_text.split('```json')[1].split('```')[0].strip()
                elif '```' in quiz_text:
                    quiz_text = quiz_text.split('```')[1].split('```')[0].strip()
                questions = json.loads(quiz_text)
            
            return {
                'questions': questions,
                'difficulty': difficulty,
                'total_questions': len(questions),
                'tokens_used': response.usage.total_tokens
            }
            
        except Exception as e:
            raise Exception(f"Failed to generate quiz: {str(e)}")
    
    def generate_flashcards(self, content: str, num_cards: int = 10) -> dict:
        """Generate flashcards from study material content"""
        
        prompt = f"""Generate {num_cards} flashcards based on the following content.

For each flashcard, provide:
1. Front: A question or prompt
2. Back: The answer or explanation

Format your response as a JSON array with this structure:
[
  {{
    "front": "Question or term",
    "back": "Answer or definition"
  }}
]

Content:
{content}
"""
        
        try:
            response = openai.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "You are a helpful study assistant that creates effective flashcards. Always respond with valid JSON only."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7,
                max_tokens=1500
            )
            
            flashcards_text = response.choices[0].message.content
            
            # Parse JSON response
            try:
                flashcards = json.loads(flashcards_text)
            except json.JSONDecodeError:
                # Try to extract JSON from markdown code blocks
                if '```json' in flashcards_text:
                    flashcards_text = flashcards_text.split('```json')[1].split('```')[0].strip()
                elif '```' in flashcards_text:
                    flashcards_text = flashcards_text.split('```')[1].split('```')[0].strip()
                flashcards = json.loads(flashcards_text)
            
            return {
                'flashcards': flashcards,
                'total_cards': len(flashcards),
                'tokens_used': response.usage.total_tokens
            }
            
        except Exception as e:
            raise Exception(f"Failed to generate flashcards: {str(e)}")
