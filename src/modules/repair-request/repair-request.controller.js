import { getAllRepairRequests } from './repair-request.service.js';
import { createRepairRequest as createRepairRequestService } from './repair-request.service.js';
import { validateRepairRequestInput } from './repair-request.validation.js';
import { assignRepairRequest as assignRepairRequestService } from './repair-request.service.js';
import { updateRepairRequestStatus as updateRepairRequestStatusService } from './repair-request.service.js';

export const getRepairRequests = async (req, res) => {
    try {
        const repairRequests = await getAllRepairRequests();

        res.status(200).json(repairRequests);
    } catch (error) {
        console.error('Error fetching repair requests:', error);

        res.status(500).json({
            message: 'Internal server error',
        });
    }
};

export const createRepairRequest = async (req, res) => {
    try {
        const errors = validateRepairRequestInput(req.body);

        if (errors.length > 0) {
            return res.status(400).json({ errors });
        }

        const repairRequest = await createRepairRequestService(req.body);

        res.status(201).json(repairRequest);
    } catch (error) {
        console.error('Error creating repair request:', error);

        res.status(500).json({
            message: 'Internal server error',
        });
    }
};

export const assignRepairRequest = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ message: 'Invalid repair request id' });
        }

        const { result, repairRequest } = await assignRepairRequestService(id);

        if (result === 'NOT_FOUND') {
            return res.status(404).json({ message: 'Repair request not found' });
        }

        if (result === 'NOT_PENDING') {
            return res.status(409).json({ message: 'Repair request is not pending' });
        }

        if (result === 'NO_MATCH') {
            return res.status(409).json({ message: 'No suitable technician available' });
        }

        res.status(200).json(repairRequest);
    } catch (error) {
        console.error('Error assigning repair request:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const updateRepairRequestStatus = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const status = req.body?.status;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ message: 'Invalid repair request id' });
        }

        if (!['IN_PROGRESS', 'COMPLETED', 'CANCELLED'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const { result, repairRequest } =
            await updateRepairRequestStatusService(id, status);

        if (result === 'NOT_FOUND') {
            return res.status(404).json({ message: 'Repair request not found' });
        }

        if (result === 'INVALID_TRANSITION') {
            return res.status(409).json({ message: 'Status change not allowed' });
        }

        res.status(200).json(repairRequest);
    } catch (error) {
        console.error('Error updating repair request status:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};