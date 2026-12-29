import { db } from '../../database/prisma.js';

export const findMatchingTechnician = async ({ repairType, serviceAreaId }) => {
    const technicians = await db.orm.public.Technician
        .where({ availability: 'AVAILABLE' })
        .include('skills', (p) => p.include('skill'))
        .include('serviceAreas')
        .include('repairRequests')
        .all();

    const requiredSkill = repairType.trim().toLowerCase();

    const matches = technicians.filter((technician) => {
        const hasSkill = technician.skills.some(
            ({ skill }) => skill.name.trim().toLowerCase() === requiredSkill
        );

        const coversArea = technician.serviceAreas.some(
            (area) => area.serviceAreaId === serviceAreaId
        );

        return hasSkill && coversArea;
    });

    const countActiveJobs = (technician) =>
        technician.repairRequests.filter((job) =>
            ['ASSIGNED', 'IN_PROGRESS'].includes(job.status)
        ).length;

    matches.sort(
        (a, b) => countActiveJobs(a) - countActiveJobs(b) || a.id - b.id
    );

    return matches[0] ?? null;
};