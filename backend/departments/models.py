from django.db import models


class Department(models.Model):
    department_name = models.CharField(max_length=120, unique=True)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["department_name"]

    def __str__(self):
        return self.department_name
