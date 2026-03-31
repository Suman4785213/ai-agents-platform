from rest_framework.routers import DefaultRouter
from django.urls import path, include
from .views import ReviewViewSet, get_reviews, add_review,  update_review, delete_review

router = DefaultRouter()
router.register('reviews', ReviewViewSet)

urlpatterns = router.urls
urlpatterns = [
    path('reviews/', get_reviews),
    path('reviews/add/', add_review),
    path('reviews/update/<str:id>/', update_review),
    path('reviews/delete/<str:id>/', delete_review),
    path('api/', include('users.urls')),
]