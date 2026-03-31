from rest_framework.routers import DefaultRouter
from .views import CategoryViewSet
from django.urls import path
from .views import get_categories, add_category

router = DefaultRouter()
router.register('categories', CategoryViewSet)


urlpatterns = [
    path('categories/', get_categories),
    path('categories/add/', add_category),
]