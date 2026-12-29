export const validateTechnicianInput = (data) => {
    const errors = [];

    if (!data.name || typeof data.name !== 'string' || !data.name.trim()) {
        errors.push('Name is required');
    }

    if (
        !Array.isArray(data.skillIds) ||
        data.skillIds.length === 0 ||
        !data.skillIds.every((id) => Number.isInteger(id) && id > 0)
    ) {
        errors.push('Skill IDs must be a non-empty array of positive integers');
    }

    if (
        !Array.isArray(data.serviceAreaIds) ||
        data.serviceAreaIds.length === 0 ||
        !data.serviceAreaIds.every((id) => Number.isInteger(id) && id > 0)
    ) {
        errors.push('Service area IDs must be a non-empty array of positive integers');
    }

    return errors;
};

export const validateTechnicianUpdateInput = (data) => {
    const errors = [];
    const allowedFields = ['name', 'skillIds', 'serviceAreaIds', 'availability'];

    const fields = Object.keys(data);

    if (fields.length === 0) {
        errors.push('At least one field is required');
    }

    const unknownFields = fields.filter(
        (field) => !allowedFields.includes(field)
    );

    if (unknownFields.length > 0) {
        errors.push(`Unknown fields: ${unknownFields.join(', ')}`);
    }

    if ('name' in data) {
        if (typeof data.name !== 'string' || !data.name.trim()) {
            errors.push('Name must be a non-empty string');
        }
    }

    if ('skillIds' in data) {
        if (
            !Array.isArray(data.skillIds) ||
            data.skillIds.length === 0 ||
            !data.skillIds.every((id) => Number.isInteger(id) && id > 0)
        ) {
            errors.push('Skill IDs must be a non-empty array of positive integers');
        }
    }

    if ('serviceAreaIds' in data) {
        if (
            !Array.isArray(data.serviceAreaIds) ||
            data.serviceAreaIds.length === 0 ||
            !data.serviceAreaIds.every((id) => Number.isInteger(id) && id > 0)
        ) {
            errors.push('Service area IDs must be a non-empty array of positive integers');
        }
    }

    if (
        'availability' in data &&
        !['AVAILABLE', 'UNAVAILABLE'].includes(data.availability)
    ) {
        errors.push('Availability must be AVAILABLE or UNAVAILABLE');
    }

    return errors;
};