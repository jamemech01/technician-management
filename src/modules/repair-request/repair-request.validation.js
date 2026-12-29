export const validateRepairRequestInput = (data) => {
    const errors = [];

    if (
        typeof data.customerName !== 'string' ||
        !data.customerName.trim()
    ) {
        errors.push('Customer name is required');
    }

    if (
        typeof data.description !== 'string' ||
        !data.description.trim()
    ) {
        errors.push('Description is required');
    }

    if (
        typeof data.repairType !== 'string' ||
        !data.repairType.trim()
    ) {
        errors.push('Repair type is required');
    }

    if (
        !Number.isInteger(data.serviceAreaId) ||
        data.serviceAreaId <= 0
    ) {
        errors.push('Service area ID must be a positive integer');
    }

    return errors;
};