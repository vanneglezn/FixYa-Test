FixYa-Test

Sistema web para gestión de servicios técnicos desarrollado con:

FastAPI (Backend)
React + Vite (Frontend)
PostgreSQL (Base de datos)
Requisitos

Instalar previamente:

Python 3.13+
Node.js
PostgreSQL
pgAdmin
Git
Clonar repositorio
git clone https://github.com/vanneglezn/FixYa-Test.git

Entrar al proyecto:

cd FixYa-Test
Configuración Backend

Entrar a carpeta app:

cd app

Crear entorno virtual:

python -m venv .venv

Activar entorno virtual:

Windows
.\.venv\Scripts\Activate.ps1

Instalar dependencias:

pip install -r requirements.txt
Configuración PostgreSQL

Instalar PostgreSQL y pgAdmin.

Crear base de datos:

fixya

Usuario:

postgres

Contraseña:

1234
Configuración database.py

Verificar que el archivo app/database.py tenga:

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg://postgres:1234@localhost:5432/fixya"
)
Ejecutar Backend

Desde la raíz del proyecto:

uvicorn app.main:app --reload

Backend disponible en:

http://127.0.0.1:8000

Swagger:

http://127.0.0.1:8000/docs
Configuración Frontend

Abrir otra terminal.

Entrar a frontend:

cd frontend

Instalar dependencias:

npm install

Ejecutar frontend:

npm run dev

Frontend disponible en:

http://localhost:5173