from django.db import models
from django.contrib.auth.models import User
from categories.models import Category

class Agent(models.Model):
    developer = models.ForeignKey(User, on_delete=models.CASCADE)
    name = models.CharField(max_length=200)
    description = models.TextField()
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True)
    api_url = models.URLField()
    price = models.CharField(max_length=50, choices=[('Free','Free'),('Paid','Paid')])
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name
# Create your models here.
