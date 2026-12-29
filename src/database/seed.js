import { db } from './prisma.js';
import { createTechnician } from '../modules/technician/technician.service.js';
import { createRepairRequest } from '../modules/repair-request/repair-request.service.js';

const skills = [
    'Plumbing',
    'Electrical',
    'Air Conditioning',
    'Appliance Repair',
];

const serviceAreas = [
    'Bangkok',
    'Nonthaburi',
    'Pathum Thani',
];

const seed = async () => {
    for (const name of skills) {
        await db.orm.public.Skill.upsert({
            create: { name },
            update: {},
            conflictOn: ['name'],
        });
    }

    for (const name of serviceAreas) {
        await db.orm.public.ServiceArea.upsert({
            create: { name },
            update: {},
            conflictOn: ['name'],
        });
    }

    const skillRows = await db.orm.public.Skill.all();
    const areaRows = await db.orm.public.ServiceArea.all();
    const skillId = (name) => skillRows.find((s) => s.name === name).id;
    const areaId = (name) => areaRows.find((a) => a.name === name).id;

    const technicians = [
        { name: 'Prasit', skills: ['Plumbing', 'Electrical'], areas: ['Bangkok', 'Nonthaburi'] },
        { name: 'Kanya', skills: ['Air Conditioning'], areas: ['Bangkok'] },
        { name: 'Niran', skills: ['Appliance Repair'], areas: ['Bangkok'], availability: 'UNAVAILABLE' },
    ];

    for (const { name, skills: names, areas, availability } of technicians) {
        const found = await db.orm.public.Technician.where({ name }).all();
        if (found.length > 0) continue;

        await createTechnician({
            name,
            skillIds: names.map(skillId),
            serviceAreaIds: areas.map(areaId),
        });

        if (availability) {
            await db.orm.public.Technician.where({ name }).updateFirst({ availability });
        }
    }

    const requests = [
        { customerName: 'Sample Assigned', description: 'Power outlet is broken', repairType: 'Electrical' },
        { customerName: 'Sample Pending', description: 'Washing machine does not start', repairType: 'Appliance Repair' },
    ];

    for (const request of requests) {
        const found = await db.orm.public.RepairRequest
            .where({ customerName: request.customerName })
            .all();
        if (found.length > 0) continue;

        await createRepairRequest({ ...request, serviceAreaId: areaId('Bangkok') });
    }

    console.log('Seed completed successfully');
};

seed()
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await db.close();
    });