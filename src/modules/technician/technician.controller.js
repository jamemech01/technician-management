import {
    getAllTechnicians,
    getTechnicianById as getTechnicianByIdService,
    createTechnician as createTechnicianService,
    updateTechnician as updateTechnicianService,
} from './technician.service.js';

import {
    validateTechnicianInput,
    validateTechnicianUpdateInput,
} from './technician.validation.js';

export const getTechnicians = async (req, res) => {
    try {
        const technicians = await getAllTechnicians();

        res.status(200).json(technicians);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Internal server error',
        });
    }
};

export const getTechnicianById = async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'Invalid technician ID',
        });
    }

    try {
        const technician = await getTechnicianByIdService(id);

        if (!technician) {
            return res.status(404).json({
                message: 'Technician not found',
            });
        }

        return res.status(200).json(technician);
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Internal server error',
        });
    }
};

export const createTechnician = async (req, res) => {
    const errors = validateTechnicianInput(req.body);

    if (errors.length > 0) {
        return res.status(400).json({ errors });
    }

    try {
        const technician = await createTechnicianService(req.body);

        return res.status(201).json(technician);
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Internal server error',
        });
    }
};

export const updateTechnician = async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'Invalid technician ID',
        });
    }

    const errors = validateTechnicianUpdateInput(req.body);

    if (errors.length > 0) {
        return res.status(400).json({ errors });
    }

    try {
        const technician = await updateTechnicianService(id, req.body);

        if (!technician) {
            return res.status(404).json({
                message: 'Technician not found',
            });
        }

        return res.status(200).json(technician);
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Internal server error',
        });
    }
};