from django.shortcuts import render
from django.contrib.auth.models import User
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import permission_classes

@api_view(['POST'])
def register(request):
    print("REGISTER HIT")
    print(request.data)
    username = request.data.get('username');
    email = request.data.get('email');
    password = request.data.get('password')

    if User.objects.filter(username=username).exists():
        return Response(
            {
                'error': 'Username already exists'
            },
            status = status.HTTP_400_BAD_REQUEST
        )
    user = User.objects.create_user(
        username = username,
        email = email,
        password = password
    )
    refresh = RefreshToken.for_user(user)
    return Response({
    "token": str(refresh.access_token),
    "refresh": str(refresh),
    "user": {
        "id": user.id,
        "username": user.username,
        "email": user.email
    }
})

from django.contrib.auth import authenticate
@api_view(['POST'])
def login(request):
    identifier = request.data.get('username_or_email')
    password = request.data.get('password')

    if not identifier or not password:
        return Response(
            {
                "error": "Username/email and password are required"
            },
            status = status.HTTP_400_BAD_REQUEST
        )

    # Allow login with either username or email by resolving to a username.
    user_obj = User.objects.filter(email__iexact=identifier).first() \
        or User.objects.filter(username__iexact=identifier).first()
    username = user_obj.username if user_obj else identifier

    user = authenticate(username=username, password=password)

    if not user:
        return Response(
            {
                "error": "Invalid credentials"
            },
            status = status.HTTP_401_UNAUTHORIZED
        )

    refresh = RefreshToken.for_user(user)
    return Response({
        "message": "User logged in successfully",
        "token": str(refresh.access_token),
        "refresh": str(refresh),
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email
        }
    })



@api_view(['GET'])
@permission_classes([IsAuthenticated])
def profile(request):
    return Response({
        "message": "User profile",
        "user": {
            "username": request.user.username,
            "email": request.user.email,
        }
    })
    