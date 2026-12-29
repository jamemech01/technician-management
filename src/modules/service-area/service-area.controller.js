import { getAllServiceAreas } from './service-area.service.js';

export const getServiceAreas = async (req, res) => {
    try {
        const serviceAreas = await getAllServiceAreas();

        res.status(200).json(serviceAreas);
    } catch (error) {
        console.error('Error fetching service areas:', error);

        res.status(500).json({
            message: 'Internal server error',
        });
    }
};