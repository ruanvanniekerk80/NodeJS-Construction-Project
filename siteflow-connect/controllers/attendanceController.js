const Attendance = require('../models/Attendance');
const Project = require('../models/Project');
const Client = require('../models/Client');

// GET /clients/:clientId/projects/:projectId/logbook
exports.getLogbookByProject = async (req, res, next) => {
  try {
    const { clientId, projectId } = req.params;

    const client = await Client.findById(clientId).lean();
    const project = await Project.findById(projectId).lean();

    if (!client || !project) {
      return res.status(404).render('404', { message: 'Client or Project not found' });
    }

    const logEntries = await Attendance.find({ projectId }).sort({ date: -1 }).lean();

    // Calculate total hours logged on site
    const totalHours = logEntries.reduce((acc, entry) => acc + (entry.hoursWorked || 0), 0);

    res.render('logbook/index', {
      title: `Site Logbook - ${project.projectName}`,
      clientData: client,
      projectData: project,
      logEntries,
      totalHours,
    });
  } catch (error) {
    console.error('Error fetching site logbook:', error);
    next(error);
  }
};

// GET /clients/:clientId/projects/:projectId/logbook/new
exports.renderNewLogForm = async (req, res, next) => {
  try {
    const { clientId, projectId } = req.params;

    const client = await Client.findById(clientId).lean();
    const project = await Project.findById(projectId).lean();

    if (!client || !project) {
      return res.status(404).render('404', { message: 'Client or Project not found' });
    }

    res.render('logbook/new', {
      title: `Log Attendance - ${project.projectName}`,
      clientData: client,
      projectData: project,
      error: null,
    });
  } catch (error) {
    console.error('Error rendering logbook form:', error);
    next(error);
  }
};

// POST /clients/:clientId/projects/:projectId/logbook
exports.createLogEntry = async (req, res, next) => {
  const { clientId, projectId } = req.params;
  const { workerName, role, date, hoursWorked, shiftNotes } = req.body;

  try {
    if (!workerName || !workerName.trim() || !hoursWorked) {
      const client = await Client.findById(clientId).lean();
      const project = await Project.findById(projectId).lean();

      return res.status(400).render('logbook/new', {
        title: `Log Attendance - ${project.projectName}`,
        clientData: client,
        projectData: project,
        error: 'Worker name and hours worked are required.',
      });
    }

    await Attendance.create({
      projectId,
      workerName: workerName.trim(),
      role,
      date: date || Date.now(),
      hoursWorked: parseFloat(hoursWorked),
      shiftNotes: shiftNotes ? shiftNotes.trim() : '',
    });

    res.redirect(`/clients/${clientId}/projects/${projectId}/logbook`);
  } catch (error) {
    console.error('Error logging attendance:', error);
    next(error);
  }
};

// POST /clients/:clientId/projects/:projectId/logbook/:logId/delete
exports.deleteLogEntry = async (req, res, next) => {
  const { clientId, projectId, logId } = req.params;

  try {
    await Attendance.findByIdAndDelete(logId);
    res.redirect(`/clients/${clientId}/projects/${projectId}/logbook`);
  } catch (error) {
    console.error('Error deleting log entry:', error);
    next(error);
  }
};