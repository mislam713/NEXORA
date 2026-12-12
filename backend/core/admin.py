
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):

    fieldsets = UserAdmin.fieldsets + (
        ('Student Information', {
            'fields': (
                'role',
                'department',
                'education',
                'experience',
            )
        }),
    )

    list_display = (
        'username',
        'email',
        'role',
        'is_staff',
    )


# MEMBER 2 - ADMIN MANAGEMENT

from .models import (
    Department, Skill, SkillAlias,
    JobProfile, JobRequirement, LearningResource
)


class RequirementInline(admin.TabularInline):
    model = JobRequirement
    extra = 1


@admin.register(JobProfile)
class JobProfileAdmin(admin.ModelAdmin):
    list_display = ('title', 'department', 'experience')
    search_fields = ('title',)
    list_filter = ('department',)
    inlines = [RequirementInline]


admin.site.register(Department)
admin.site.register(Skill)
admin.site.register(SkillAlias)
admin.site.register(JobRequirement)
admin.site.register(LearningResource)

from .models import (
    SavedJobTarget, SearchHistory,
    StudentSkill, Evidence,
    GapReport, LearningProgress
)

admin.site.register(SavedJobTarget)
admin.site.register(SearchHistory)
admin.site.register(StudentSkill)
admin.site.register(Evidence)
admin.site.register(GapReport)
admin.site.register(LearningProgress)