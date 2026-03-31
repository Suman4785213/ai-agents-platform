from django.shortcuts import render

# Create your views here.
from rest_framework import viewsets
from .models import Review
from .serializers import ReviewSerializer
from utils.mongo import reviews_collection
from rest_framework.response import Response
from rest_framework.decorators import api_view
from bson import ObjectId
from users.auth import token_required

@api_view(['GET'])
@token_required
def get_reviews(request):
    data = list(reviews_collection.find({}, {'_id': 0}))
    return Response(data)

@api_view(['PUT'])
def update_review(request, id):
    data = request.data
    reviews_collection.update_one(
        {"_id": ObjectId(id)},
        {"$set": data}
    )
    return Response({"message": "Review updated"})
@api_view(['DELETE'])
def delete_review(request, id):
    reviews_collection.delete_one({"_id": ObjectId(id)})
    return Response({"message": "Review deleted"})

class ReviewViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.all()
    serializer_class = ReviewSerializer

@api_view(['POST'])
def add_review(request):
    data = request.data
    reviews_collection.insert_one(data)
    return Response({"message": "Review added"})