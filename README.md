# AI Study Planner

An intelligent study management application that helps students organize materials, generate AI-powered summaries, create quizzes, and track their learning progress.

## Features

- **Study Material Management**: Upload and organize your study materials by subject
- **AI-Powered Summaries**: Generate concise summaries of your study materials using OpenAI
- **Smart Quiz Generation**: Automatically create quizzes from your materials to test knowledge
- **Flashcard Generator**: Create flashcards for efficient memorization
- **Progress Tracking**: Monitor study time, quiz scores, and learning streaks
- **Study Goals**: Set and track daily/weekly study goals
- **Analytics Dashboard**: Visualize your learning progress with detailed statistics

## Tech Stack

### Frontend
- **HTML5, CSS3, JavaScript (Vanilla JS)** - No frameworks, pure web technologies
- **Single Page Application (SPA)** - Client-side routing for smooth navigation
- **Responsive Design** - Mobile-first approach with modern dark theme

### Backend
- **Python 3.9+** with Flask - RESTful API server
- **Supabase** - PostgreSQL database with Row Level Security
- **OpenAI API** - GPT-based content generation for summaries and quizzes

## Prerequisites

- Python 3.9 or higher
- Supabase account (already connected)
- OpenAI API key (for AI features)

## Installation

1. **Install Python dependencies**:
```bash
pip install -r requirements.txt
```

2. **Set up environment variables**:

The following variables are already configured from your Supabase integration:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_KEY`

You need to add:
- `OPENAI_API_KEY` - Your OpenAI API key for AI features

3. **Database is already set up** - The SQL migrations have been executed and your database schema is ready.

## Running the Application

Start the development server:

```bash
python run.py
```

The application will be available at:
- Frontend: http://localhost:5000
- Backend API: http://localhost:5000/api

## Project Structure

```
ai-study-planner/
├── backend/
│   ├── app.py              # Flask application factory
│   ├── config.py           # Configuration management
│   ├── database.py         # Supabase client
│   ├── middleware/
│   │   └── auth.py         # Authentication middleware
│   ├── services/
│   │   └── ai_service.py   # OpenAI integration
│   └── routes/
│       ├── auth.py         # Authentication endpoints
│       ├── materials.py    # Study materials & AI features
│       └── progress.py     # Analytics & progress tracking
├── public/
│   ├── index.html          # Main HTML file
│   ├── css/
│   │   └── main.css        # Application styles
│   └── js/
│       ├── app.js          # Application entry point & routing
│       ├── api.js          # API client
│       ├── state.js        # State management
│       ├── router.js       # SPA router
│       ├── utils.js        # Utility functions
│       └── pages/          # Page components
│           ├── login.js
│           ├── signup.js
│           ├── dashboard.js
│           ├── materials.js
│           ├── material-detail.js
│           ├── new-material.js
│           ├── quizzes.js
│           ├── quiz-detail.js
│           └── progress.js
├── scripts/
│   ├── 01-create-tables.sql    # Database schema (executed)
│   └── 02-enable-rls.sql       # RLS policies (executed)
└── run.py                  # Application runner
```

## Database Schema

The application uses the following tables:

- **users** - User accounts and profiles
- **study_materials** - User's study content
- **summaries** - AI-generated summaries
- **quizzes** - Generated quizzes
- **quiz_attempts** - Quiz results and scores
- **study_sessions** - Study time tracking
- **study_goals** - User goals and targets
- **flashcards** - Generated flashcards

All tables have Row Level Security (RLS) enabled to ensure users can only access their own data.

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new user account
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Study Materials
- `GET /api/materials` - List user's materials
- `POST /api/materials` - Create new material
- `GET /api/materials/:id` - Get specific material
- `PUT /api/materials/:id` - Update material
- `DELETE /api/materials/:id` - Delete material

### AI Features
- `POST /api/materials/:id/summarize` - Generate summary
- `POST /api/materials/:id/quiz` - Generate quiz
- `POST /api/materials/:id/flashcards` - Generate flashcards

### Quizzes
- `GET /api/materials/quizzes` - List all quizzes
- `GET /api/materials/quizzes/:id` - Get specific quiz
- `POST /api/materials/quizzes/:id/submit` - Submit quiz answers

### Progress
- `GET /api/progress/sessions` - Get study sessions
- `POST /api/progress/sessions` - Log study session
- `GET /api/progress/goals` - Get study goals
- `POST /api/progress/goals` - Create study goal
- `GET /api/progress/analytics` - Get user analytics

## Usage Guide

1. **Sign up** for an account or log in
2. **Add study materials** from the Materials page
3. **Generate AI content**:
   - Click on a material to view details
   - Use the "Generate Summary" button for AI summaries
   - Use "Generate Quiz" to create practice quizzes
   - Use "Generate Flashcards" for memorization tools
4. **Take quizzes** to test your knowledge
5. **Track progress** on the Progress page
6. **Set goals** to stay motivated

## Development

The application uses a vanilla JavaScript SPA architecture:

- **Router**: Client-side routing without page reloads
- **State Management**: Simple reactive state system
- **API Client**: Centralized API communication with authentication
- **Component Pattern**: Page-based component structure

## Security Features

- JWT-based authentication with Supabase Auth
- Row Level Security (RLS) on all database tables
- CORS protection
- Password hashing
- Secure session management
- Input validation and sanitization

## Future Enhancements

- Spaced repetition algorithm for flashcards
- Collaborative study groups
- Mobile app (React Native or Flutter)
- Offline support with service workers
- Voice-to-text for material input
- Integration with popular note-taking apps
- Advanced analytics and insights

## License

MIT License - See LICENSE file for details

## Support

For issues or questions, please contact support or open an issue in the repository.
