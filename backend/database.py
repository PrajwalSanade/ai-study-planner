from supabase import create_client, Client
from backend.config import Config

class Database:
    """Supabase database client wrapper"""
    
    _client: Client = None
    
    @classmethod
    def get_client(cls) -> Client:
        """Get or create Supabase client"""
        if cls._client is None:
            cls._client = create_client(
                Config.SUPABASE_URL,
                Config.SUPABASE_ANON_KEY
            )
        return cls._client
    
    @classmethod
    def set_auth_token(cls, token: str):
        """Set authentication token for RLS"""
        client = cls.get_client()
        client.auth.set_session(token)
        return client
