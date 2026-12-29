import { db } from '../../database/prisma.js';
import { findMatchingTechnician } from '../matching/matching.service.js';

export const getAllRepairRequests = async () => {
    return await db.orm.public.RepairRequest
        .include('serviceArea')
        .include('technician')
        .all();
};

export const createRepairRequest = async (data) => {
    const {
        customerName,
        description,
        repairType,
        serviceAreaId,
    } = data;

    const technician = await findMatchingTechnician({
        repairType,
        serviceAreaId,
    });

    return await db.orm.public.RepairRequest.create({
        customerName: customerName.trim(),
        description: description.trim(),
        repairType: repairType.trim(),
        serviceAreaId,
        technicianId: technician?.id ?? null,
        status: technician ? 'ASSIGNED' : 'PENDING',
    });
};

export const assignRepairRequest = async (id) => {
    const requests = await db.orm.public.RepairRequest
        .where({ id })
        .all();

    const request = requests[0];

    if (!request) {
        return { result: 'NOT_FOUND' };
    }

    if (request.status !== 'PENDING') {
        return { result: 'NOT_PENDING' };
    }

    const technician = await findMatchingTechnician({
        repairType: request.repairType,
        serviceAreaId: request.serviceAreaId,
    });

    if (!technician) {
        return { result: 'NO_MATCH' };
    }

    const updated = await db.orm.public.RepairRequest
        .where({ id, status: 'PENDING' })
        .updateFirst({
            technicianId: technician.id,
            status: 'ASSIGNED',
        });

    if (!updated) {
        return { result: 'NOT_PENDING' };
    }

    return { result: 'ASSIGNED', repairRequest: updated };
};

const allowedTransitions = {
    PENDING: ['CANCELLED'],
    ASSIGNED: ['IN_PROGRESS', 'CANCELLED'],
    IN_PROGRESS: ['COMPLETED', 'CANCELLED'],
    COMPLETED: [],
    CANCELLED: [],
};

export const updateRepairRequestStatus = async (id, status) => {
    const requests = await db.orm.public.RepairRequest
        .where({ id })
        .all();

    const request = requests[0];

    if (!request) {
        return { result: 'NOT_FOUND' };
    }

    if (!allowedTransitions[request.status].includes(status)) {
        return { result: 'INVALID_TRANSITION' };
    }

    const updated = await db.orm.public.RepairRequest
        .where({ id, status: request.status })
        .updateFirst({ status });

    if (!updated) {
        return { result: 'INVALID_TRANSITION' };
    }

    return { result: 'UPDATED', repairRequest: updated };
};