from django.contrib import admin
from django.urls import path, include
from .views import api_home

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', api_home),
    path('api/', include('agents.urls')),
    path('api/', include('categories.urls')),
    path('api/', include('reviews.urls')),
    path('api/', include('users.urls')),
]