
import re
from pathlib import Path

from django.http import FileResponse
from django.shortcuts import get_object_or_404
from django.core.validators import URLValidator
from django.core.exceptions import ValidationError

from rest_framework.decorators import api_view, throttle_classes
from rest_framework.throttling import UserRateThrottle
from rest_framework.response import Response

from .models import (
    JobProfile, Skill, SkillAlias,
    SavedJobTarget, SearchHistory,
    StudentSkill, Evidence,
    GapReport, LearningProgress
)

from .serializers import JobSerializer


# MEMBER 3: MANUAL JOB SEARCH

@api_view(['GET'])
def search_jobs(request):

    query = request.GET.get('q', '').strip()[:500]
    department = request.GET.get('department', '')

    jobs = JobProfile.objects.all()

    if department:
        jobs = jobs.filter(department__name__iexact=department)

    if query:
        from django.db.models import Q

        jobs = jobs.filter(
            Q(title__icontains=query) |
            Q(description__icontains=query) |
            Q(requirements__skill__name__icontains=query) |
            Q(requirements__skill__skillalias__alias__icontains=query)
        ).distinct()

        SearchHistory.objects.create(
            user=request.user,
            query=query
        )

    return Response(JobSerializer(jobs, many=True).data)


# MEMBER 3: CAREER GOAL MATCHING

class CareerSearchThrottle(UserRateThrottle):
    rate = '20/hour'


@api_view(['POST'])
@throttle_classes([CareerSearchThrottle])
def ai_search(request):

    goal = str(request.data.get('goal', '')).strip()[:500]

    if not goal:
        return Response(
            {'detail': 'Enter your career goal.'},
            status=400
        )

    goal = goal.lower()

    for alias in SkillAlias.objects.select_related('skill'):
        goal = re.sub(
            r'\b' + re.escape(alias.alias.lower()) + r'\b',
            alias.skill.name.lower(),
            goal
        )

    words = set(re.findall(r'\w+', goal))
    results = []

    for job in JobProfile.objects.all():

        skills = [
            r.skill.name
            for r in job.requirements.all()
        ]

        matched = [
            s for s in skills if s.lower() in goal
        ]

        title_words = set(job.title.lower().split())

        score = len(matched) * 3 + len(words & title_words) * 2

        if score > 0:
            data = JobSerializer(job).data
            data['match_score'] = score
            data['reason'] = (
                'Matching skills: ' + ', '.join(matched)
                if matched else
                'Matches keywords in your career goal.'
            )

            results.append(data)

    results.sort(
        key=lambda x: x['match_score'],
        reverse=True
    )

    SearchHistory.objects.create(
        user=request.user,
        query=goal
    )

    return Response(results[:5])


@api_view(['GET', 'POST'])
def target_job(request):

    if request.method == 'POST':

        job = get_object_or_404(
            JobProfile,
            pk=request.data.get('job_id')
        )

        SavedJobTarget.objects.update_or_create(
            user=request.user,
            defaults={'job': job}
        )

        return Response({'message': 'Target job saved.'})

    target = SavedJobTarget.objects.filter(
        user=request.user
    ).first()

    return Response(
        JobSerializer(target.job).data
        if target else None
    )


@api_view(['GET'])
def search_history(request):

    history = SearchHistory.objects.filter(
        user=request.user
    ).order_by('-created_at')[:20]

    return Response(list(history.values(
        'id', 'query', 'created_at'
    )))


# MEMBER 4: SKILL ASSESSMENT

@api_view(['GET', 'POST'])
def student_skills(request):

    if request.method == 'POST':

        skill = get_object_or_404(
            Skill, pk=request.data.get('skill_id')
        )

        try:
            level = int(request.data.get('level'))
        except (ValueError, TypeError):
            return Response(
                {'detail': 'Invalid level.'},
                status=400
            )

        if not 0 <= level <= 5:
            return Response(
                {'detail': 'Level must be between 0 and 5.'},
                status=400
            )

        StudentSkill.objects.update_or_create(
            user=request.user,
            skill=skill,
            defaults={'level': level}
        )

        return Response({'message': 'Skill saved.'})

    ratings = {
        s.skill_id: s.level
        for s in StudentSkill.objects.filter(
            user=request.user
        )
    }

    return Response([
        {
            'id': skill.id,
            'name': skill.name,
            'level': ratings.get(skill.id, 0)
        }
        for skill in Skill.objects.all().order_by('name')
    ])


# MEMBER 4: EVIDENCE MANAGEMENT

@api_view(['GET', 'POST'])
def evidence_manager(request):

    if request.method == 'POST':

        title = str(request.data.get('title', '')).strip()
        kind = request.data.get('evidence_type')
        url = request.data.get('url', '')
        uploaded = request.FILES.get('file')

        if not title or len(title) > 200:
            return Response(
                {'detail': 'Enter a valid title.'},
                status=400
            )

        if kind not in ['CV', 'Certificate', 'Project']:
            return Response(
                {'detail': 'Invalid evidence type.'},
                status=400
            )

        if kind == 'Project':
            try:
                URLValidator(schemes=['http', 'https'])(url)
            except ValidationError:
                return Response(
                    {'detail': 'Enter a valid project URL.'},
                    status=400
                )
            uploaded = None

        else:

            if not uploaded:
                return Response(
                    {'detail': 'Select a PDF file.'},
                    status=400
                )

            if (
                Path(uploaded.name).suffix.lower() != '.pdf'
                or uploaded.content_type != 'application/pdf'
                or uploaded.size > 5 * 1024 * 1024
                or uploaded.read(5) != b'%PDF-'
            ):
                return Response(
                    {'detail': 'Only PDF files up to 5 MB allowed.'},
                    status=400
                )

            uploaded.seek(0)
            url = ''

        Evidence.objects.create(
            user=request.user,
            title=title,
            evidence_type=kind,
            file=uploaded or '',
            url=url
        )

        return Response({'message': 'Evidence saved.'})

    items = Evidence.objects.filter(
        user=request.user
    ).order_by('-created_at')

    return Response([
        {
            'id': e.id,
            'title': e.title,
            'type': e.evidence_type,
            'url': e.url,
            'has_file': bool(e.file)
        }
        for e in items
    ])


@api_view(['GET', 'DELETE'])
def evidence_detail(request, pk):

    item = get_object_or_404(
        Evidence, pk=pk, user=request.user
    )

    if request.method == 'DELETE':
        if item.file:
            item.file.delete(save=False)

        item.delete()

        return Response({'message': 'Deleted.'})

    if not item.file:
        return Response(
            {'detail': 'No file available.'},
            status=404
        )

    return FileResponse(
        item.file.open('rb'),
        as_attachment=True,
        filename=Path(item.file.name).name
    )


# MEMBER 5: GAP ANALYSIS ENGINE

@api_view(['GET', 'POST'])
def gap_analysis(request):

    target = SavedJobTarget.objects.filter(
        user=request.user
    ).first()

    if not target:
        return Response(
            {'detail': 'Select a target job first.'},
            status=400
        )

    job = target.job

    ratings = {
        s.skill_id: s.level
        for s in StudentSkill.objects.filter(
            user=request.user
        )
    }

    items = []
    total = 0
    total_weight = 0

    for requirement in job.requirements.all():

        s = ratings.get(requirement.skill_id, 0)
        r = requirement.required_level
        w = requirement.weight

        if s >= r:
            status = 'Matched'
        elif not requirement.mandatory:
            status = 'Preferred Improvement'
        elif s == 0:
            status = 'Missing'
        else:
            status = 'Partial Gap'

        total += w * min(s / r, 1)
        total_weight += w

        items.append({
            'skill_id': requirement.skill_id,
            'skill': requirement.skill.name,
            'student_level': s,
            'required_level': r,
            'weight': w,
            'status': status,
            'resources': list(
                requirement.skill.resources.values(
                    'title', 'url'
                )
            )
        })

    if request.user.experience < job.experience:

        items.append({
            'skill_id': None,
            'skill': 'Work Experience',
            'student_level': request.user.experience,
            'required_level': job.experience,
            'weight': 0,
            'status': 'Eligibility Gap',
            'resources': []
        })

    score = round(
        total / total_weight * 100, 2
    ) if total_weight else 0

    if request.method == 'POST':

        GapReport.objects.create(
            user=request.user,
            job=job,
            score=score,
            items=items
        )

    return Response({
        'job': job.title,
        'score': score,
        'items': items
    })


@api_view(['GET'])
def analysis_history(request):

    reports = GapReport.objects.filter(
        user=request.user
    ).order_by('created_at')

    return Response([
        {
            'id': report.id,
            'job': report.job.title,
            'score': report.score,
            'date': report.created_at.strftime(
                '%d %b %H:%M'
            )
        }
        for report in reports
    ])


# MEMBER 5: LEARNING PROGRESS

@api_view(['GET', 'POST'])
def learning_progress(request):

    target = SavedJobTarget.objects.filter(
        user=request.user
    ).first()

    if not target:
        return Response(
            {'detail': 'Select a target job first.'},
            status=400
        )

    if request.method == 'POST':

        requirement = get_object_or_404(
            target.job.requirements,
            skill_id=request.data.get('skill_id')
        )

        completed = request.data.get('completed')

        if not isinstance(completed, bool):
            return Response(
                {'detail': 'Invalid completion value.'},
                status=400
            )

        LearningProgress.objects.update_or_create(
            user=request.user,
            job=target.job,
            skill=requirement.skill,
            defaults={'completed': completed}
        )

        return Response({'message': 'Progress saved.'})

    records = LearningProgress.objects.filter(
        user=request.user,
        job=target.job,
        completed=True
    )

    return Response(list(
        records.values_list('skill_id', flat=True)
    ))
