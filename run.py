#!/usr/bin/env python3
"""
AI Study Planner Application Runner
Starts both the Python Flask backend and serves the frontend
"""

import os
import sys
from backend.app import create_app

def main():
    # Check for required environment variables
    required_vars = ['SUPABASE_URL', 'SUPABASE_SERVICE_KEY']
    missing_vars = [var for var in required_vars if not os.getenv(var)]
    
    if missing_vars:
        print("Error: Missing required environment variables:")
        for var in missing_vars:
            print(f"  - {var}")
        print("\nPlease set these variables in your .env file or environment.")
        sys.exit(1)
    
    # Warn about optional variables
    if not os.getenv('OPENAI_API_KEY'):
        print("Warning: OPENAI_API_KEY not set. AI features will not work.")
        print("Please add your OpenAI API key to enable summaries, quizzes, and flashcards.\n")
    
    # Create and run the Flask app
    app = create_app()
    
    print("=" * 60)
    print("  AI Study Planner - Development Server")
    print("=" * 60)
    print(f"\n  Frontend: http://localhost:5000")
    print(f"  Backend API: http://localhost:5000/api")
    print("\n  Press CTRL+C to stop the server\n")
    print("=" * 60 + "\n")
    
    # Run the Flask development server
    app.run(
        host='0.0.0.0',
        port=5000,
        debug=True,
        use_reloader=True
    )

if __name__ == '__main__':
    main()
