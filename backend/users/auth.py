import jwt
from rest_framework.response import Response
from functools import wraps

SECRET_KEY = "mysecretkey"


def token_required(func):
    @wraps(func)
    def wrapper(request, *args, **kwargs):
        token = request.headers.get('Authorization')

        if not token:
            return Response({"error": "Token missing"}, status=401)

        try:
            token = token.split(" ")[1]
            payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
            # Attach user info to request
            request.user_payload = payload
        except Exception:
            return Response({"error": "Invalid token"}, status=401)

        return func(request, *args, **kwargs)

    return wrapper


def developer_required(func):
    """Decorator that requires the user to have 'developer' role."""
    @wraps(func)
    def wrapper(request, *args, **kwargs):
        token = request.headers.get('Authorization')

        if not token:
            return Response({"error": "Token missing"}, status=401)

        try:
            token = token.split(" ")[1]
            payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
            request.user_payload = payload
        except Exception:
            return Response({"error": "Invalid token"}, status=401)

        role = payload.get("role", "user")
        if role != "developer":
            return Response({"error": "Developer access required"}, status=403)

        return func(request, *args, **kwargs)

    return wrapper