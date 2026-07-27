const Equipment = require('../models/Equipment');
const Project = require('../models/Project');
const Client = require('../models/Client');

// GET /clients/:clientId/projects/:projectId/equipment
exports.getEquipmentByProject = async (req, res, next) => {
  try {
    const { clientId, projectId } = req.params;

    const client = await Client.findById(clientId).lean();
    const project = await Project.findById(projectId).lean();

    if (!client || !project) {
      return res.status(404).render('404', { message: 'Client or Project not found' });
    }

    const equipmentList = await Equipment.find({ projectId }).sort({ createdAt: -1 }).lean();

    res.render('equipment/index', {
      title: `Equipment - ${project.projectName}`,
      clientData: client,
      projectData: project,
      equipmentList,
    });
  } catch (error) {
    console.error('Error fetching equipment:', error);
    next(error);
  }
};

// GET /clients/:clientId/projects/:projectId/equipment/new
exports.renderNewEquipmentForm = async (req, res, next) => {
  try {
    const { clientId, projectId } = req.params;

    const client = await Client.findById(clientId).lean();
    const project = await Project.findById(projectId).lean();

    if (!client || !project) {
      return res.status(404).render('404', { message: 'Client or Project not found' });
    }

    res.render('equipment/new', {
      title: `Allocate Equipment - ${project.projectName}`,
      clientData: client,
      projectData: project,
      error: null,
    });
  } catch (error) {
    console.error('Error rendering equipment form:', error);
    next(error);
  }
};

// POST /clients/:clientId/projects/:projectId/equipment
exports.createEquipment = async (req, res, next) => {
  const { clientId, projectId } = req.params;
  const { name, assetTag, category, status } = req.body;

  try {
    if (!name || !name.trim() || !assetTag || !assetTag.trim()) {
      const client = await Client.findById(clientId).lean();
      const project = await Project.findById(projectId).lean();

      return res.status(400).render('equipment/new', {
        title: `Allocate Equipment - ${project.projectName}`,
        clientData: client,
        projectData: project,
        error: 'Equipment name and Asset Tag are required.',
      });
    }

    await Equipment.create({
      projectId,
      name: name.trim(),
      assetTag: assetTag.trim().toUpperCase(),
      category,
      status: status || 'Deployed',
    });

    res.redirect(`/clients/${clientId}/projects/${projectId}/equipment`);
  } catch (error) {
    console.error('Error allocating equipment:', error);
    next(error);
  }
};

// POST /clients/:clientId/projects/:projectId/equipment/:equipmentId/delete
exports.deleteEquipment = async (req, res, next) => {
  const { clientId, projectId, equipmentId } = req.params;

  try {
    await Equipment.findByIdAndDelete(equipmentId);
    res.redirect(`/clients/${clientId}/projects/${projectId}/equipment`);
  } catch (error) {
    console.error('Error deleting equipment:', error);
    next(error);
  }
};