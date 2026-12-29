import { Router } from 'express';
import { getServiceAreas } from './service-area.controller.js';

const router = Router();

router.get('/', getServiceAreas);

export default router;