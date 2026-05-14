from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./food_tracker.db"
    OFF_BASE_URL: str = "https://world.openfoodfacts.org/api/v0"
    CORS_ORIGINS: list[str] = ["*"]  # restrict to specific origins in production

    # Future auth fields:
    # SECRET_KEY: str = "change-me"
    # JWT_ALGORITHM: str = "HS256"
    # ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")


settings = Settings()
