
from django.db import models
from django.contrib.auth.models import AbstractUser


class User(AbstractUser):

    ROLE_CHOICES = [
        ('student', 'Student'),
        ('admin', 'Admin'),
    ]

    role = models.CharField(
        max_length=10,
        choices=ROLE_CHOICES,
        default='student'
    )

    department = models.CharField(
        max_length=100,
        blank=True
    )

    education = models.CharField(
        max_length=200,
        blank=True
    )

    experience = models.PositiveIntegerField(
        default=0
    )

    def __str__(self):
        return self.username


# MEMBER 2 - JOB CATALOGUE

from django.core.validators import MinValueValidator, MaxValueValidator


class Department(models.Model):
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name


class Skill(models.Model):
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name


class SkillAlias(models.Model):
    skill = models.ForeignKey(Skill, on_delete=models.CASCADE)
    alias = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.alias


class JobProfile(models.Model):
    title = models.CharField(max_length=150)
    department = models.ForeignKey(
        Department, on_delete=models.CASCADE
    )
    description = models.TextField(blank=True)
    education = models.CharField(max_length=200, blank=True)
    experience = models.PositiveIntegerField(default=0)

    def __str__(self):
        return self.title


class JobRequirement(models.Model):
    job = models.ForeignKey(
        JobProfile,
        on_delete=models.CASCADE,
        related_name='requirements'
    )
    skill = models.ForeignKey(Skill, on_delete=models.CASCADE)
    required_level = models.PositiveIntegerField(
        default=3,
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    weight = models.PositiveIntegerField(
        default=3,
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    mandatory = models.BooleanField(default=True)

    class Meta:
        unique_together = ('job', 'skill')

    def __str__(self):
        return f"{self.job} - {self.skill}"


class LearningResource(models.Model):
    skill = models.ForeignKey(
        Skill,
        on_delete=models.CASCADE,
        related_name='resources'
    )
    title = models.CharField(max_length=200)
    url = models.URLField()

    def __str__(self):
        return self.title


# MEMBER 3, 4 AND 5

class SavedJobTarget(models.Model):
    user = models.OneToOneField(
        User, on_delete=models.CASCADE
    )
    job = models.ForeignKey(
        JobProfile, on_delete=models.CASCADE
    )


class SearchHistory(models.Model):
    user = models.ForeignKey(
        User, on_delete=models.CASCADE
    )
    query = models.CharField(max_length=500)
    created_at = models.DateTimeField(auto_now_add=True)


class StudentSkill(models.Model):
    user = models.ForeignKey(
        User, on_delete=models.CASCADE
    )
    skill = models.ForeignKey(
        Skill, on_delete=models.CASCADE
    )
    level = models.PositiveIntegerField(
        default=0,
        validators=[MinValueValidator(0), MaxValueValidator(5)]
    )

    class Meta:
        unique_together = ('user', 'skill')


class Evidence(models.Model):
    user = models.ForeignKey(
        User, on_delete=models.CASCADE
    )
    title = models.CharField(max_length=200)
    evidence_type = models.CharField(max_length=30)
    file = models.FileField(
        upload_to='evidence/', blank=True
    )
    url = models.URLField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)


class GapReport(models.Model):
    user = models.ForeignKey(
        User, on_delete=models.CASCADE
    )
    job = models.ForeignKey(
        JobProfile, on_delete=models.CASCADE
    )
    score = models.FloatField(default=0)
    items = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)


class LearningProgress(models.Model):
    user = models.ForeignKey(
        User, on_delete=models.CASCADE
    )
    job = models.ForeignKey(
        JobProfile, on_delete=models.CASCADE
    )
    skill = models.ForeignKey(
        Skill, on_delete=models.CASCADE
    )
    completed = models.BooleanField(default=False)

    class Meta:
        unique_together = ('user', 'job', 'skill')
