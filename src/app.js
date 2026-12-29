import express from 'express';
import technicianRoutes from './modules/technician/technician.routes.js';
import skillRoutes from './modules/skill/skill.routes.js';
import serviceAreaRoutes from './modules/service-area/service-area.routes.js';
import repairRequestRoutes from './modules/repair-request/repair-request.routes.js';

const app = express();

app.use(express.json());

app.use('/technicians', technicianRoutes);
app.use('/skills', skillRoutes);
app.use('/service-areas', serviceAreaRoutes);
app.use('/repair-requests', repairRequestRoutes);

export default app;