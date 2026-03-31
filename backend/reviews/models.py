from django.db import models
from django.contrib.auth.models import User
from agents.models import Agent

class Review(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    agent = models.ForeignKey(Agent, on_delete=models.CASCADE)
    rating = models.IntegerField()
    comment = models.TextField()
