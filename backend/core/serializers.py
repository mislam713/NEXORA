
import uuid

from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import User


class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        validators=[validate_password]
    )

    class Meta:
        model = User
        fields = [
            'first_name',
            'last_name',
            'email',
            'password',
            'department',
        ]

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "Email already registered."
            )
        return value

    def create(self, validated_data):

        user_id = "NX-" + uuid.uuid4().hex[:10].upper()

        user = User.objects.create_user(
            username=user_id,
            role='student',
            **validated_data
        )

        return user


class UserSerializer(serializers.ModelSerializer):

    class Meta:
        model = User

        fields = [
            'id',
            'username',
            'first_name',
            'last_name',
            'email',
            'role',
            'department',
            'education',
            'experience',
            'is_staff',
        ]

        read_only_fields = [
            'id',
            'username',
            'role',
            'email',
            'is_staff',
        ]


# MEMBER 2 - SERIALIZERS

from .models import (
    Department, Skill, SkillAlias,
    JobProfile, JobRequirement, LearningResource
)


class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = '__all__'


class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = '__all__'


class AliasSerializer(serializers.ModelSerializer):
    class Meta:
        model = SkillAlias
        fields = '__all__'


class ResourceSerializer(serializers.ModelSerializer):
    class Meta:
        model = LearningResource
        fields = '__all__'


class RequirementSerializer(serializers.ModelSerializer):
    skill_name = serializers.CharField(
        source='skill.name', read_only=True
    )

    class Meta:
        model = JobRequirement
        fields = '__all__'


class JobSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(
        source='department.name', read_only=True
    )
    requirements = RequirementSerializer(
        many=True, read_only=True
    )

    class Meta:
        model = JobProfile
        fields = '__all__'
