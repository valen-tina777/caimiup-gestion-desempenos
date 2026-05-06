import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from dotenv import load_dotenv

# Cargar variables de entorno desde el archivo .env
load_dotenv()

# 1. Configuración de la URL de conexión (tomada del archivo secreto)
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL")

# 2. Crear el motor de la base de datos
engine = create_engine(SQLALCHEMY_DATABASE_URL)

# 3. Crear la fábrica de sesiones (cada petición tendrá su propia sesión)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 4. Clase base para nuestros modelos (tablas)
Base = declarative_base()

# 5. Dependencia para inyectar la BD en los endpoints
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()