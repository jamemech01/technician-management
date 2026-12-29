import { db } from '../../database/prisma.js';

export const getAllServiceAreas = async () => {
    return await db.orm.public.ServiceArea
        .where({})
        .all();
};