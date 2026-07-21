from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    MISTRAL_API_KEY: str
    SARVAM_API_KEY: str
    WHISPER_MODEL: str = "base"
    SARVAM_STT_MODEL: str = "saaras:v2.5"

    GOOGLE_CLIENT_ID: str

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


    RESEND_API_KEY: str = ""

settings = Settings()