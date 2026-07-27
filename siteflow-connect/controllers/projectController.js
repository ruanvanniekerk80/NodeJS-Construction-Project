const Project = require('../models/Project');
const Client = require('../models/Client');
const Equipment = require('../models/Equipment');

// Get all projects for a specific client
exports.getProjectsByClient = async (req, res, next) => {
  try {
    const { clientId } = req.params;
    const client = await Client.findById(clientId).lean();

    if (!client) {
      return res.status(404).render('404', { message: 'Client not found' });
    }

    const projects = await Project.find({ clientId }).lean();

    res.render('projects/index', {
      title: 'Projects - ' + client.companyName,
      clientData: client,
      projects,
    });
  } catch (error) {
    console.error('Error fetching projects:', error);
    next(error);
  }
};

// Render form to create a new project
exports.renderNewProjectForm = async (req, res, next) => {
  try {
    const { clientId } = req.params;
    const client = await Client.findById(clientId).lean();

    if (!client) {
      return res.status(404).render('404', { message: 'Client not found' });
    }

    res.render('projects/new', {
      title: 'New Project - ' + client.companyName,
      clientData: client,
    });
  } catch (error) {
    console.error('Error rendering project form:', error);
    next(error);
  }
};

// Handle POST request to create a new project
exports.createProject = async (req, res, next) => {
  try {
    const { clientId } = req.params;
    const { projectName, siteAddress, status } = req.body;

    await Project.create({
      clientId,
      projectName,
      siteAddress,
      status,
    });

    res.redirect(`/clients/${clientId}/projects`);
  } catch (error) {
    console.error('Error creating project:', error);
    next(error);
  }
};

// Handle POST request to delete a project
exports.deleteProject = async (req, res, next) => {
  try {
    const { clientId, id } = req.params;

    // First delete any equipment associated with this project site
    await Equipment.deleteMany({ projectId: id });

    // Then delete the project itself
    await Project.findByIdAndDelete(id);

    res.redirect(`/clients/${clientId}/projects`);
  } catch (error) {
    console.error('Error deleting project:', error);
    next(error);
  }
};