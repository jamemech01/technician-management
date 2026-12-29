import { getAllSkills } from './skill.service.js';

export const getSkills = async (req, res) => {
    try {
        const skills = await getAllSkills();

        res.status(200).json(skills);
    } catch (error) {
        console.error('Error fetching skills:', error);

        res.status(500).json({
            message: 'Internal server error',
        });
    }
};