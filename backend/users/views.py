from rest_framework.decorators import api_view
from rest_framework.response import Response
from utils.mongo import users_collection
import bcrypt
import jwt
import datetime

SECRET_KEY = "mysecretkey"


@api_view(['POST'])
def register(request):
    data = request.data

    username = data.get("username", "").strip()
    password = data.get("password", "")
    role = data.get("role", "user")   # Accept 'user' or 'developer'

    if not username or not password:
        return Response({"error": "Username and password are required"}, status=400)

    # Prevent duplicate usernames
    if users_collection.find_one({"username": username}):
        return Response({"error": "Username already taken"}, status=409)

    if role not in ["user", "developer"]:
        role = "user"

    hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())

    user = {
        "username": username,
        "password": hashed,
        "role": role,
    }

    users_collection.insert_one(user)
    return Response({"message": "User registered successfully"}, status=201)


@api_view(['POST'])
def login(request):
    data = request.data

    username = data.get("username", "").strip()
    password = data.get("password", "")

    user = users_collection.find_one({"username": username})

    if not user:
        return Response({"error": "User not found"}, status=404)

    if not bcrypt.checkpw(password.encode('utf-8'), user['password']):
        return Response({"error": "Wrong password"}, status=401)

    payload = {
        "username": user["username"],
        "role": user.get("role", "user"),
        "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=24),
    }

    token = jwt.encode(payload, SECRET_KEY, algorithm="HS256")

    return Response({
        "token": token,
        "username": user["username"],
        "role": user.get("role", "user"),
    })