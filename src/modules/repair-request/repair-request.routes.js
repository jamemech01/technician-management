import { Router } from 'express';
import {
    getRepairRequests,
    createRepairRequest,
    assignRepairRequest,
    updateRepairRequestStatus,
} from './repair-request.controller.js';

const router = Router();

router.get('/', getRepairRequests);
router.post('/', createRepairRequest);
router.post('/:id/assign', assignRepairRequest);
router.patch('/:id/status', updateRepairRequestStatus);

export default router;