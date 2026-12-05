from django.db import models
from django.contrib.auth.models import User

class SmileRecord(models.Model):

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='smile_records'
    )

    image = models.ImageField(
        upload_to='uploads/'
    )

    score = models.FloatField(null=True, blank=True)
    happy_percentage = models.FloatField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)