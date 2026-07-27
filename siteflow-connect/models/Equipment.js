const mongoose = require('mongoose');

const equipmentSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Equipment name/description is required'],
      trim: true,
    },
    assetTag: {
      type: String,
      required: [true, 'Asset tag or serial number is required'],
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
      enum: ['Deployed', 'Available', 'Under Maintenance'],
      default: 'Deployed',
    },
    assignedDate: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Equipment', equipmentSchema);