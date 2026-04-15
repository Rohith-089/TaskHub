# TaskHub - Secure Task Management System

TaskHub is a full-stack, production-style backend system built with **FastAPI** and **MongoDB**, featuring a secure JWT-based authentication system and Role-Based Access Control (RBAC).

## Features
- **Secure Authentication**: JWT-based login and registration with hashed passwords (bcrypt).
- **RBAC**: Multi-role support (`user` and `admin`).
- **CRUD Operations**: Complete task management with user association.
- **Admin Access**: Admins can view and manage tasks for all users.
- **Modern UI**: A premium, dark-themed frontend built with Vanilla JS and CSS.
- **API Documentation**: Automatic Swagger UI at `/docs`.

## Tech Stack
- **Backend**: FastAPI, Motor (Async MongoDB), Pydantic, Python-jose.
- **Database**: MongoDB Atlas.
- **Frontend**: HTML5, CSS3 (Vanilla), JavaScript (ES6+).

## Setup Instructions

### 1. Prerequisites
- Python 3.10+
- MongoDB Atlas account (or local MongoDB).

### 2. Installation
1. Clone the repository and navigate to the `taskHub` folder.
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Configure environment variables in `.env`:
   ```env
   MONGODB_URL="your_mongodb_connection_string"
   DATABASE_NAME="taskHub"
   SECRET_KEY="your_secret_key"
   ALGORITHM="HS256"
   ACCESS_TOKEN_EXPIRE_MINUTES=60
   ```

### 3. Running the Application
Start the FastAPI server:
```bash
python app/main.py
```
Or use uvicorn directly:
```bash
uvicorn app.main:app --reload
```
The application will be available at `http://localhost:8000`.

## API Documentation
Once the server is running, you can access:
- **Swagger UI**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **Redoc**: [http://localhost:8000/redoc](http://localhost:8000/redoc)

## Project Structure
```
taskHub/
├── app/
│   ├── core/         # Auth, Config, Security
│   ├── db/           # MongoDB Connection
│   ├── models/       # DB Models
│   ├── schemas/      # Pydantic validation
│   ├── services/     # Business logic
│   ├── routes/       # API endpoints
│   └── main.py       # Entry point
├── static/           # Frontend assets
├── .env              # Secrets
└── requirements.txt  # Dependencies
```

## Scalability Approach
- **Modular Routing**: Each entity (Auth, Tasks, Users) has its own router, making it easy to add new modules.
- **Separation of Concerns**: Business logic is isolated in `services`, while data validation is handled by `schemas`.
- **Asynchronous DB**: Using `motor` ensures the application can handle high concurrency without blocking.
- **Dependency Injection**: RBAC is enforced through FastAPI dependencies, making authorization logic reusable and clean.
