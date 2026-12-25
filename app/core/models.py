from django.db import models

from django.contrib.auth.models import User


class Conversation(models.Model):

    user = models.ForeignKey(User, on_delete=models.CASCADE)

    title = models.CharField(max_length=200, default="New Conversation")

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):

        return f"{self.user.username} - " f"{self.title}"


class Message(models.Model):

    conversation = models.ForeignKey(
        Conversation, on_delete=models.CASCADE, related_name="messages"
    )

    role = models.CharField(max_length=20)

    content = models.TextField()

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):

        return self.role


class Chunk(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    title = models.CharField(max_length=120)
    body = models.TextField()
    vectors = models.JSONField()


class Task(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    topic = models.CharField(max_length=120)
    due = models.DateTimeField()
    done = models.BooleanField(default=False)


class Preference(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    memory = models.TextField(blank=True)
    enabled = models.BooleanField(default=False)
