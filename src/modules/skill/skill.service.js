import { db } from '../../database/prisma.js';

export const getAllSkills = async () => {
    return await db.orm.public.Skill
        .where({})
        .all();
};