import { db } from '../../database/prisma.js';

export const getAllTechnicians = async () => {
    const technicians = await db.orm.public.Technician
        .include('skills', (p) => p.include('skill'))
        .include('serviceAreas', (p) => p.include('serviceArea'))
        .all();

    return technicians.map((technician) => ({
        id: technician.id,
        name: technician.name,
        availability: technician.availability,
        skills: technician.skills.map(({ skill }) => ({
            id: skill.id,
            name: skill.name,
        })),
        serviceAreas: technician.serviceAreas.map(({ serviceArea }) => ({
            id: serviceArea.id,
            name: serviceArea.name,
        })),
        createdAt: technician.createdAt,
        updatedAt: technician.updatedAt,
    }));
};

export const getTechnicianById = async (id) => {
    const technicians = await db.orm.public.Technician
        .where({ id })
        .include('skills', (p) => p.include('skill'))
        .include('serviceAreas', (p) => p.include('serviceArea'))
        .all();

    const technician = technicians[0];

    if (!technician) {
        return null;
    }

    return {
        id: technician.id,
        name: technician.name,
        availability: technician.availability,
        skills: technician.skills.map(({ skill }) => ({
            id: skill.id,
            name: skill.name,
        })),
        serviceAreas: technician.serviceAreas.map(({ serviceArea }) => ({
            id: serviceArea.id,
            name: serviceArea.name,
        })),
        createdAt: technician.createdAt,
        updatedAt: technician.updatedAt,
    };
};

export const createTechnician = async (data) => {
    const { name, skillIds, serviceAreaIds } = data;

    return await db.orm.public.Technician.create({
        name,
        skills: (p) =>
            p.create(
                skillIds.map((skillId) => ({
                    skillId,
                }))
            ),
        serviceAreas: (p) =>
            p.create(
                serviceAreaIds.map((serviceAreaId) => ({
                    serviceAreaId,
                }))
            ),
    });
};

export const updateTechnician = async (id, data) => {
    return await db.transaction(async (tx) => {
        const technicians = await tx.orm.public.Technician
            .where({ id })
            .all();

        if (technicians.length === 0) {
            return null;
        }

        if ('name' in data) {
            await tx.orm.public.Technician
                .where({ id })
                .updateFirst({
                    name: data.name.trim(),
                });
        }

        if ('availability' in data) {
            await tx.orm.public.Technician
                .where({ id })
                .updateFirst({
                    availability: data.availability,
                });
        }

        if ('skillIds' in data) {
            await tx.orm.public.TechnicianSkill
                .where({ technicianId: id })
                .deleteAll();

            await tx.orm.public.TechnicianSkill.createAll(
                data.skillIds.map((skillId) => ({
                    technicianId: id,
                    skillId,
                }))
            );
        }

        if ('serviceAreaIds' in data) {
            await tx.orm.public.TechnicianServiceArea
                .where({ technicianId: id })
                .deleteAll();

            await tx.orm.public.TechnicianServiceArea.createAll(
                data.serviceAreaIds.map((serviceAreaId) => ({
                    technicianId: id,
                    serviceAreaId,
                }))
            );
        }

        const updatedTechnicians = await tx.orm.public.Technician
            .where({ id })
            .include('skills', (p) => p.include('skill'))
            .include('serviceAreas', (p) => p.include('serviceArea'))
            .all();

        const updated = updatedTechnicians[0];

        return {
            id: updated.id,
            name: updated.name,
            availability: updated.availability,
            skills: updated.skills.map(({ skill }) => ({
                id: skill.id,
                name: skill.name,
            })),
            serviceAreas: updated.serviceAreas.map(({ serviceArea }) => ({
                id: serviceArea.id,
                name: serviceArea.name,
            })),
            createdAt: updated.createdAt,
            updatedAt: updated.updatedAt,
        };
    });
};