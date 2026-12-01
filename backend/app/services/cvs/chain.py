from uuid import UUID

from app.models.job import Job


def version_chain_of(job: Job, jobs: dict[UUID, Job]) -> list[Job]:
    members = {job.id: job}
    current = jobs.get(job.parent_job_id) if job.parent_job_id else None
    while current is not None and current.id not in members:
        members[current.id] = current
        current = jobs.get(current.parent_job_id) if current.parent_job_id else None
    grew = True
    while grew:
        children = [
            item
            for item in jobs.values()
            if item.parent_job_id in members and item.id not in members
        ]
        members.update({item.id: item for item in children})
        grew = bool(children)
    return list(members.values())
