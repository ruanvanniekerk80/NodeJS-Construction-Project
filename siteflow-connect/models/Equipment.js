const mongoose = require('mongoose');

const equipmentHistorySchema = new mongoose.Schema(
  {
    action: {
      type: String,
      enum: ['Deployed', 'Released', 'Created', 'Updated'],
      required: true,
    },
    clientName: { type: String, default: '—' },
    projectName: { type: String, default: '—' },
    user: { type: String, default: 'System' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const equipmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Equipment name/description is required'],
      trim: true,
    },
    assetTag: {
      type: String,
      required: [true, 'Asset tag or serial number is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    category: {
      type: String,
      enum: ['Heavy Machinery', 'Power Tools', 'Scaffolding & Rigging', 'Safety Gear', 'Generators & Power', 'Other'],
      default: 'Other',
    },
    status: {
      type: String,
      enum: ['Available', 'Deployed', 'Under Maintenance'],
      default: 'Available',
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      default: null,
    },
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      default: null,
    },
    assignedDate: { type: Date, default: null },
    assignedBy: { type: String, default: null },
    // Historical audit trail of all movements
    history: [equipmentHistorySchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Equipment', equipmentSchema);