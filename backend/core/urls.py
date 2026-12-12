
from django.urls import path

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from .views import RegisterView, ProfileView


urlpatterns = [

    path(
        'register/',
        RegisterView.as_view()
    ),

    path(
        'login/',
        TokenObtainPairView.as_view()
    ),

    path(
        'token/refresh/',
        TokenRefreshView.as_view()
    ),

    path(
        'profile/',
        ProfileView.as_view()
    ),

]


# MEMBER 2 - API ROUTES

from rest_framework.routers import DefaultRouter

from .views import (
    DepartmentViewSet, SkillViewSet,
    AliasViewSet, JobViewSet,
    RequirementViewSet, ResourceViewSet
)

router = DefaultRouter()

router.register('departments', DepartmentViewSet)
router.register('skills', SkillViewSet)
router.register('aliases', AliasViewSet)
router.register('jobs', JobViewSet)
router.register('requirements', RequirementViewSet)
router.register('resources', ResourceViewSet)

urlpatterns += router.urls


from . import career

urlpatterns += [
    path('search-jobs/', career.search_jobs),
    path('ai-search/', career.ai_search),
    path('target-job/', career.target_job),
    path('search-history/', career.search_history),
    path('student-skills/', career.student_skills),
    path('evidence/', career.evidence_manager),
    path('evidence/<int:pk>/', career.evidence_detail),
    path('analysis/', career.gap_analysis),
    path('analysis-history/', career.analysis_history),
    path('learning-progress/', career.learning_progress),
]
