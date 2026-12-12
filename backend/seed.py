
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from core.models import (
    Department, Skill, SkillAlias,
    JobProfile, JobRequirement, LearningResource
)

jobs = {
    'Frontend Developer': [
        'HTML', 'CSS', 'JavaScript', 'React', 'Git'
    ],
    'Backend Developer': [
        'Python', 'Django', 'SQL', 'REST API', 'Git'
    ],
    'Full Stack Developer': [
        'React', 'JavaScript', 'Python', 'Django', 'SQL'
    ],
    'Data Scientist': [
        'Python', 'Statistics', 'Machine Learning', 'SQL', 'Pandas'
    ],
    'AI Engineer': [
        'Python', 'Machine Learning', 'Deep Learning', 'PyTorch', 'NLP'
    ],
    'Cybersecurity Analyst': [
        'Networking', 'Linux', 'Python', 'Cybersecurity', 'Git'
    ],
    'Software Engineer': [
        'Java', 'Python', 'Data Structures', 'Algorithms', 'Git'
    ],
    'DevOps Engineer': [
        'Linux', 'Docker', 'Kubernetes', 'Git', 'Networking'
    ],
    'Data Analyst': [
        'SQL', 'Python', 'Excel', 'Statistics', 'Power BI'
    ],
    'Mobile App Developer': [
        'Java', 'Kotlin', 'Flutter', 'REST API', 'Git'
    ]
}

department, _ = Department.objects.get_or_create(name='CSE')

for title, skills in jobs.items():

    job, _ = JobProfile.objects.get_or_create(
        title=title,
        department=department,
        defaults={
            'description': f'Build your career as a {title}.',
            'education': 'BSc in CSE or related field'
        }
    )

    for index, name in enumerate(skills):

        skill, _ = Skill.objects.get_or_create(name=name)

        JobRequirement.objects.get_or_create(
            job=job,
            skill=skill,
            defaults={
                'required_level': 4 if index < 2 else 3,
                'weight': 5 if index < 2 else 3,
                'mandatory': index < 4
            }
        )

        LearningResource.objects.get_or_create(
            skill=skill,
            title=f'Learn {name}',
            defaults={
                'url': 'https://www.youtube.com/results?search_query='
                       + name.replace(' ', '+') + '+tutorial'
            }
        )

        LearningResource.objects.get_or_create(
            skill=skill,
            title=f'Practice {name}',
            defaults={
                'url': 'https://www.google.com/search?q='
                       + name.replace(' ', '+') + '+exercises'
            }
        )

aliases = {
    'JS': 'JavaScript',
    'ML': 'Machine Learning',
    'DL': 'Deep Learning',
    'ReactJS': 'React',
    'DSA': 'Data Structures'
}

for alias, name in aliases.items():
    skill = Skill.objects.get(name=name)
    SkillAlias.objects.get_or_create(
        alias=alias,
        defaults={'skill': skill}
    )

print('NEXORA catalogue created successfully!')
print('Jobs:', JobProfile.objects.count())
print('Skills:', Skill.objects.count())
print('Resources:', LearningResource.objects.count())
