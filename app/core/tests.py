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

    def test_practice_and_schedule(self):
        self.client.force_authenticate(User.objects.create_user("learner"))

        def post(a, **d):
            response = self.client.post("/api/work", dict(action=a, **d))
            self.assertEqual(response.status_code, 200)
            return response.data

        for mode, response, hint in [
            ("Coding", "O(log n)", "Correct"),
            ("Aptitude", "-4%", "Correct"),
            ("English", "Hello", "words"),
            ("Interview", "action", "result"),
            ("Placement", "problem", "impact"),
            ("Discussion", "because", "however"),
        ]:
            self.assertIn(
                hint,
                post("practice", mode=mode, response=response)["messages"][-1][
                    "content"
                ],
            )
        t = post("task", topic="SQL", due="2030-11-02T09:00")["tasks"][0]
        self.assertTrue(post("done", id=t["id"])["tasks"][0]["done"])
        self.assertEqual(
            post("memory", enabled="on", memory="concise")["memory"], "concise"
        )
        self.assertEqual(post("memory", memory="x")["memory"], "")
        post(
            "upload",
            file=SimpleUploadedFile("notes.txt", b"Photosynthesis converts light."),
        )
        self.assertIn(
            "____",
            post("ask", subject="Science", mode="Quiz", question="light")["messages"][
                -1
            ]["content"],
        )
        self.assertFalse(post("erase")["messages"])
