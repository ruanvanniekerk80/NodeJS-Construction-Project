const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    workerName: {
      type: String,
      required: [true, 'Worker or team lead name is required'],
      trim: true,
    },
    role: {
      type: String,
      required: [true, 'Role or trade is required'],
      enum: ['Site Supervisor', 'Electrician', 'Plumber', 'General Laborer', 'Subcontractor', 'Safety Officer', 'Other'],
      default: 'General Laborer',
    },
    date: {
      type: Date,
      default: Date.now,
      required: true,
    },
    hoursWorked: {
      type: Number,
      required: [true, 'Hours worked is required'],
      min: [0.5, 'Hours must be at least 0.5'],
      max: [24, 'Hours cannot exceed 24 in a day'],
    },
    shiftNotes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Attendance', attendanceSchema);