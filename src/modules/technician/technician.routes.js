import { Router } from 'express';
import {
    getTechnicians,
    getTechnicianById,
    createTechnician,
    updateTechnician,
} from './technician.controller.js';

const router = Router();

router.get('/', getTechnicians);
router.get('/:id', getTechnicianById);
router.post('/', createTechnician);
router.patch('/:id', updateTechnician);

export default router;