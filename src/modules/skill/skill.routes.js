import { Router } from 'express';
import { getSkills } from './skill.controller.js';

const router = Router();

router.get('/', getSkills);

export default router;