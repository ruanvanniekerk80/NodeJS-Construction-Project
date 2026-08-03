const Equipment = require('../models/Equipment');
const Project = require('../models/Project');
const Client = require('../models/Client');

// ==================================================================
// MASTER INVENTORY CONTROLLERS
// ==================================================================

// GET /equipment (Master List)
exports.getAllEquipment = async (req, res, next) => {
  try {
    const equipmentList = await Equipment.find()
      .populate('clientId', 'companyName')
      .populate('projectId', 'projectName')
      .sort({ createdAt: -1 })
      .lean();

    res.render('equipment/global_index', {
      title: 'Company Equipment Inventory',
      equipmentList,
    });
  } catch (error) {
    console.error('Error fetching inventory:', error);
    next(error);
  }
};

// GET /equipment/new (Form)
exports.renderCreateGlobalForm = (req, res) => {
  res.render('equipment/global_new', {
    title: 'Register New Equipment',
    error: null,
  });
};

// POST /equipment (Create)
exports.createGlobalEquipment = async (req, res, next) => {
  const { name, assetTag, category, status } = req.body;
  const currentUserName = res.locals.currentUser ? res.locals.currentUser.email : 'System';

  try {
    if (!name || !name.trim() || !assetTag || !assetTag.trim()) {
      return res.status(400).render('equipment/global_new', {
        title: 'Register New Equipment',
        error: 'Name and Asset Tag are required.',
      });
    }

    await Equipment.create({
      name: name.trim(),
      assetTag: assetTag.trim().toUpperCase(),
      category,
      status: status || 'Available',
      history: [
        {
          action: 'Created',
          user: currentUserName,
          timestamp: new Date(),
        },
      ],
    });

    res.redirect('/equipment');
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).render('equipment/global_new', {
        title: 'Register New Equipment',
        error: 'Asset Tag already exists. Please use a unique tag.',
      });
    }
    console.error('Error creating global equipment:', error);
    next(error);
  }
};

// GET /equipment/:id/edit (Render Edit Form)
exports.renderEditGlobalForm = async (req, res, next) => {
  try {
    const item = await Equipment.findById(req.params.id).lean();

    if (!item) {
      return res.status(404).render('404', { message: 'Equipment item not found' });
    }

    res.render('equipment/global_edit', {
      title: `Edit ${item.name}`,
      item,
      error: null,
    });
  } catch (error) {
    console.error('Error rendering edit form:', error);
    next(error);
  }
};

// POST /equipment/:id/edit (Update Details)
exports.updateGlobalEquipment = async (req, res, next) => {
  const { name, assetTag, category, status } = req.body;
  const currentUserName = res.locals.currentUser ? res.locals.currentUser.email : 'System';

  try {
    const item = await Equipment.findById(req.params.id);
    if (!item) {
      return res.status(404).render('404', { message: 'Equipment item not found' });
    }

    item.name = name.trim();
    item.assetTag = assetTag.trim().toUpperCase();
    item.category = category;

    if (item.status !== 'Deployed' && status) {
      item.status = status;
    }

    item.history.push({
      action: 'Updated',
      user: currentUserName,
      timestamp: new Date(),
    });

    await item.save();
    res.redirect('/equipment');
  } catch (error) {
    console.error('Error updating global equipment:', error);
    next(error);
  }
};

// GET /equipment/:id/history (Full Audit Log View)
exports.getEquipmentHistory = async (req, res, next) => {
  try {
    const item = await Equipment.findById(req.params.id)
      .populate('clientId', 'companyName')
      .populate('projectId', 'projectName')
      .lean();

    if (!item) {
      return res.status(404).render('404', { message: 'Equipment item not found' });
    }

    res.render('equipment/history', {
      title: `Audit History - ${item.name}`,
      item,
    });
  } catch (error) {
    console.error('Error fetching equipment history:', error);
    next(error);
  }
};

// POST /equipment/:id/delete
exports.deleteGlobalEquipment = async (req, res, next) => {
  try {
    await Equipment.findByIdAndDelete(req.params.id);
    res.redirect('/equipment');
  } catch (error) {
    console.error('Error deleting equipment:', error);
    next(error);
  }
};


// ==================================================================
// SITE-SPECIFIC PROJECT CONTROLLERS
// ==================================================================

// GET /clients/:clientId/projects/:projectId/equipment
exports.getEquipmentByProject = async (req, res, next) => {
  try {
    const { clientId, projectId } = req.params;

    const client = await Client.findById(clientId).lean();
    const project = await Project.findById(projectId).lean();

    if (!client || !project) {
      return res.status(404).render('404', { message: 'Client or Project not found' });
    }

    const equipmentList = await Equipment.find({ projectId }).sort({ assignedDate: -1 }).lean();

    res.render('equipment/index', {
      title: `Equipment - ${project.projectName}`,
      clientData: client,
      projectData: project,
      equipmentList,
    });
  } catch (error) {
    console.error('Error fetching site equipment:', error);
    next(error);
  }
};

// GET /clients/:clientId/projects/:projectId/equipment/allocate
exports.renderAllocateForm = async (req, res, next) => {
  try {
    const { clientId, projectId } = req.params;

    const client = await Client.findById(clientId).lean();
    const project = await Project.findById(projectId).lean();
    const availableEquipment = await Equipment.find({ status: 'Available' }).lean();

    if (!client || !project) {
      return res.status(404).render('404', { message: 'Client or Project not found' });
    }

    res.render('equipment/allocate', {
      title: `Book Equipment - ${project.projectName}`,
      clientData: client,
      projectData: project,
      availableEquipment,
      error: null,
    });
  } catch (error) {
    console.error('Error rendering allocation form:', error);
    next(error);
  }
};

// POST /clients/:clientId/projects/:projectId/equipment/allocate
exports.allocateEquipmentToProject = async (req, res, next) => {
  const { clientId, projectId } = req.params;
  const { equipmentId } = req.body;

  try {
    const client = await Client.findById(clientId).lean();
    const project = await Project.findById(projectId).lean();

    if (!equipmentId) {
      const availableEquipment = await Equipment.find({ status: 'Available' }).lean();
      return res.status(400).render('equipment/allocate', {
        title: `Book Equipment - ${project.projectName}`,
        clientData: client,
        projectData: project,
        availableEquipment,
        error: 'Please select an equipment item to allocate.',
      });
    }

    const currentUserName = res.locals.currentUser ? res.locals.currentUser.email : 'Site Manager';

    const item = await Equipment.findById(equipmentId);
    item.status = 'Deployed';
    item.projectId = projectId;
    item.clientId = clientId;
    item.assignedDate = new Date();
    item.assignedBy = currentUserName;

    item.history.push({
      action: 'Deployed',
      clientName: client.companyName,
      projectName: project.projectName,
      user: currentUserName,
      timestamp: new Date(),
    });

    await item.save();

    res.redirect(`/clients/${clientId}/projects/${projectId}/equipment`);
  } catch (error) {
    console.error('Error allocating equipment:', error);
    next(error);
  }
};

// POST /clients/:clientId/projects/:projectId/equipment/:equipmentId/release
exports.releaseEquipmentFromProject = async (req, res, next) => {
  const { clientId, projectId, equipmentId } = req.params;

  try {
    const client = await Client.findById(clientId).lean();
    const project = await Project.findById(projectId).lean();
    const currentUserName = res.locals.currentUser ? res.locals.currentUser.email : 'Site Manager';

    const item = await Equipment.findById(equipmentId);

    if (item) {
      item.history.push({
        action: 'Released',
        clientName: client ? client.companyName : '—',
        projectName: project ? project.projectName : '—',
        user: currentUserName,
        timestamp: new Date(),
      });

      item.status = 'Available';
      item.projectId = null;
      item.clientId = null;
      item.assignedDate = null;
      item.assignedBy = null;

      await item.save();
    }

    res.redirect(`/clients/${clientId}/projects/${projectId}/equipment`);
  } catch (error) {
    console.error('Error releasing equipment:', error);
    next(error);
  }
};