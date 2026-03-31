from django.shortcuts import render
from users.auth import token_required

# Create your views here.
from rest_framework import viewsets
from .models import Category
from .serializers import CategorySerializer
from utils.mongo import categories_collection
from rest_framework.response import Response
from rest_framework.decorators import api_view

@api_view(['GET'])
def get_categories(request):
    data = list(categories_collection.find({}, {'_id': 0}))
    return Response(data)
class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
@api_view(['POST'])
def add_category(request):
    data = request.data
    categories_collection.insert_one(data)
    return Response({"message": "Category added"})
@api_view(['GET'])
@token_required
def get_categories(request):
    data = list(categories_collection.find({}, {'_id': 0}))
    return Response(data)


@api_view(['POST'])
@token_required
def add_category(request):
    data = request.data
    categories_collection.insert_one(data)
    return Response({"message": "Category added"})