const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  // Strictly following Arno's rule: ref is 'Client' (capital C, singular)
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: [true, 'Project must belong to a client']
  },
  projectName: {
    type: String,
    required: [true, 'Project name is required'],
    trim: true
  },
  siteAddress: {
    type: String,
    required: [true, 'Site address is required'],
    trim: true
  },
  status: {
    type: String,
    enum: ['Planning', 'In Progress', 'Completed', 'On Hold'],
    default: 'Planning'
  },
  startDate: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Project', projectSchema);