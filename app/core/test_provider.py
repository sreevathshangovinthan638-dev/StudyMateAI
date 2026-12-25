from unittest.mock import patch
from django.contrib.auth.models import User
from rest_framework.test import APITestCase
import os


class Provider(APITestCase):
    def test_provider(self):
        self.client.force_authenticate(User.objects.create_user("learner"))
        with patch.dict(
            os.environ, LLM_URL="http://localhost/test", LLM_MODEL="fixture"
        ), patch("core.views.requests.post") as call:
            call.return_value.json.return_value = {
                "choices": [{"message": {"content": "Answer"}}]
            }
            res = self.client.post(
                "/api/work",
                dict(action="ask", subject="Logic", mode="Tutor", question="Boolean"),
            )
            self.assertEqual(res.data["messages"][-1]["content"], "Answer")
            self.assertEqual(
                call.call_args.kwargs["json"]["messages"][-1]["content"], "Boolean"
            )
