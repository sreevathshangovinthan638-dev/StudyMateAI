from .models import *
from rest_framework.test import APITestCase
from django.core.files.uploadedfile import SimpleUploadedFile


class Flow(APITestCase):
    def test_private(self):
        self.client.force_authenticate(User.objects.create_user("a"))

        def post(a, **d):
            return self.client.post("/api/work", dict(action=a, **d))

        post("upload", file=SimpleUploadedFile("notes.txt", b"Mercury is a planet."))
        res = post("ask", subject="space", mode="Notes", question="planet")
        self.assertIn("Mercury", res.data["messages"][-1]["content"])
        self.client.force_authenticate(User.objects.create_user("b"))
        self.assertEqual(self.client.get("/api/work").data["docs"], [])
        post("erase")
        self.assertEqual(Chunk.objects.count(), 1)
