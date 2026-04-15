import asyncio
from app.db.mongodb import connect_to_mongo, close_mongo_connection, get_database
from app.core.security import get_password_hash


async def create_admin():
    await connect_to_mongo()
    db = get_database()

    email = "admin1@gmail.com"
    password = "admin123"

    existing = await db.users.find_one({"email": email})
    if existing:
        print("⚠️ Admin already exists")
        return

    hashed_password = get_password_hash(password)

    await db.users.insert_one({
        "email": email,
        "hashed_password": hashed_password,
        "role": "admin"
    })

    print("✅ Admin created successfully")

    await close_mongo_connection()


if __name__ == "__main__":
    asyncio.run(create_admin())