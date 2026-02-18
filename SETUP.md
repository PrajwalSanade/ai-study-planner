# Quick Setup Guide

## Step 1: Verify Environment Variables

Your Supabase integration is already connected. The following variables are configured:
- ✅ `SUPABASE_URL`
- ✅ `SUPABASE_SERVICE_KEY`

You need to add your OpenAI API key:

### Add OpenAI API Key

1. Get your API key from https://platform.openai.com/api-keys
2. Add it to your environment variables in the v0 interface:
   - Click on "Vars" in the sidebar
   - Add: `OPENAI_API_KEY` = `your-api-key-here`

## Step 2: Install Dependencies

```bash
pip install -r requirements.txt
```

The required packages are:
- Flask - Web framework
- Flask-CORS - Cross-origin requests
- python-dotenv - Environment variable management
- supabase - Supabase client
- openai - OpenAI API client
- PyJWT - JWT token handling

## Step 3: Database Setup

✅ **Already completed!** The database tables have been created and RLS policies are enabled.

Your database includes:
- users
- study_materials
- summaries
- quizzes
- quiz_attempts
- study_sessions
- study_goals
- flashcards

## Step 4: Run the Application

```bash
python run.py
```

The server will start on http://localhost:5000

## Step 5: Test the Application

1. Open http://localhost:5000 in your browser
2. Create an account (Sign up)
3. Add a study material
4. Generate a summary or quiz to test AI features
5. Take a quiz
6. Check your progress dashboard

## Troubleshooting

### Port Already in Use
If port 5000 is already in use, you can change it in `run.py`:
```python
app.run(port=5001)  # Change to any available port
```

### OpenAI API Errors
- Verify your API key is correct
- Check you have credits available in your OpenAI account
- Ensure the API key has proper permissions

### Database Connection Issues
- Verify `SUPABASE_URL` and `SUPABASE_SERVICE_KEY` are correct
- Check your Supabase project is active
- Ensure RLS policies allow your operations

### Frontend Not Loading
- Clear browser cache
- Check browser console for errors
- Verify Flask is serving static files from `public/` directory

## API Testing

You can test the API endpoints using curl or Postman:

```bash
# Health check
curl http://localhost:5000/api/health

# Sign up
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123","full_name":"Test User"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

## Development Tips

1. **Hot Reload**: Flask's debug mode enables auto-reload on code changes
2. **Console Logs**: Check the terminal for backend logs and browser console for frontend logs
3. **Database Queries**: Use Supabase dashboard to view data directly
4. **API Endpoints**: All endpoints are prefixed with `/api`

## Production Deployment

For production deployment:

1. Set `debug=False` in `app.run()`
2. Use a production WSGI server (gunicorn, uWSGI)
3. Set up proper environment variable management
4. Enable HTTPS
5. Configure CORS properly for your domain
6. Set up proper logging
7. Use connection pooling for database

Example with Gunicorn:
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 'backend.app:create_app()'
```

## Next Steps

- Customize the UI colors and theme in `public/css/main.css`
- Add more AI features or customize prompts in `backend/services/ai_service.py`
- Implement additional analytics in `backend/routes/progress.py`
- Add export functionality for study materials
- Integrate with other learning platforms

Happy studying! 🎓
