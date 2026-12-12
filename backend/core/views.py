
from rest_framework import generics
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated

from .serializers import RegisterSerializer, UserSerializer


class RegisterView(generics.CreateAPIView):

    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):

        serializer = self.get_serializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        user = serializer.save()

        return Response({
            "message": "Registration successful",
            "user_id": user.username,
        }, status=201)


class ProfileView(generics.RetrieveUpdateAPIView):

    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


# MEMBER 2 - CATALOGUE API

from rest_framework import viewsets
from rest_framework.permissions import BasePermission, SAFE_METHODS

from .models import (
    Department, Skill, SkillAlias,
    JobProfile, JobRequirement, LearningResource
)

from .serializers import (
    DepartmentSerializer, SkillSerializer,
    AliasSerializer, JobSerializer,
    RequirementSerializer, ResourceSerializer
)


class AdminWritePermission(BasePermission):
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        if request.method in SAFE_METHODS:
            return True

        return request.user.is_staff


class CatalogueViewSet(viewsets.ModelViewSet):
    permission_classes = [AdminWritePermission]


class DepartmentViewSet(CatalogueViewSet):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer


class SkillViewSet(CatalogueViewSet):
    queryset = Skill.objects.all()
    serializer_class = SkillSerializer


class AliasViewSet(CatalogueViewSet):
    queryset = SkillAlias.objects.all()
    serializer_class = AliasSerializer


class JobViewSet(CatalogueViewSet):
    queryset = JobProfile.objects.all()
    serializer_class = JobSerializer


class RequirementViewSet(CatalogueViewSet):
    queryset = JobRequirement.objects.all()
    serializer_class = RequirementSerializer


class ResourceViewSet(CatalogueViewSet):
    queryset = LearningResource.objects.all()
    serializer_class = ResourceSerializer
