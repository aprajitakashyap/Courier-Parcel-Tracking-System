const Parcel = require('../models/Parcel');
const User = require('../models/User');
const mongoose = require('mongoose');

// Create parcel (Customer only)
const createParcel = async (req, res) => {
  try {
    const { receiverName, receiverAddress } = req.body;

    // Validate required fields
    if (!receiverName || !receiverAddress) {
      return res.status(400).json({
        success: false,
        message: 'Please provide receiverName and receiverAddress',
      });
    }

    // Create new parcel
    const newParcel = new Parcel({
      sender: req.user.userId,
      receiverName,
      receiverAddress,
      status: 'Created',
    });

    // Save parcel
    await newParcel.save();

    // Populate sender information
    await newParcel.populate('sender', 'name email');

    res.status(201).json({
      success: true,
      message: 'Parcel created successfully',
      data: newParcel,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating parcel',
      error: error.message,
    });
  }
};

// Get parcels of logged-in customer
const getMyParcels = async (req, res) => {
  try {
    const parcels = await Parcel.find({ sender: req.user.userId })
      .populate('sender', 'name email')
      .populate('assignedAgent', 'name email');

    res.status(200).json({
      success: true,
      message: 'Parcels retrieved successfully',
      count: parcels.length,
      data: parcels,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving parcels',
      error: error.message,
    });
  }
};

// Get parcels assigned to logged-in agent
const getAgentParcels = async (req, res) => {
  try {
    const parcels = await Parcel.find({ assignedAgent: req.user.userId })
      .populate('sender', 'name email')
      .populate('assignedAgent', 'name email');

    res.status(200).json({
      success: true,
      message: 'Assigned parcels retrieved successfully',
      count: parcels.length,
      data: parcels,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving assigned parcels',
      error: error.message,
    });
  }
};

// Get all parcels (Admin only)
const getAllParcels = async (req, res) => {
  try {
    const parcels = await Parcel.find()
      .populate('sender', 'name email')
      .populate('assignedAgent', 'name email');

    res.status(200).json({
      success: true,
      message: 'All parcels retrieved successfully',
      count: parcels.length,
      data: parcels,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving parcels',
      error: error.message,
    });
  }
};

// Assign agent to parcel (Admin only)
const assignAgent = async (req, res) => {
  try {
    const { id } = req.params;
    const { agentId } = req.body;

    // Validate parcel ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid parcel ID',
      });
    }

    // Validate agent ID
    if (!agentId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide agentId',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(agentId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid agent ID',
      });
    }

    // Check if user is actually an agent
    const agent = await User.findById(agentId);
    if (!agent || agent.role !== 'agent') {
      return res.status(400).json({
        success: false,
        message: 'User is not a delivery agent',
      });
    }

    // Find parcel and update
    const parcel = await Parcel.findById(id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    parcel.assignedAgent = agentId;
    parcel.status = 'Assigned';
    await parcel.save();

    // Populate references
    await parcel.populate('sender', 'name email');
    await parcel.populate('assignedAgent', 'name email');

    res.status(200).json({
      success: true,
      message: 'Agent assigned successfully',
      data: parcel,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error assigning agent',
      error: error.message,
    });
  }
};

// Update parcel status (Agent only)
const updateParcelStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate parcel ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid parcel ID',
      });
    }

    // Validate status
    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Please provide status',
      });
    }

    const validStatuses = ['Created', 'Assigned', 'Picked', 'In Transit', 'Delivered'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Choose from: ${validStatuses.join(', ')}`,
      });
    }

    // Find parcel
    const parcel = await Parcel.findById(id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    // Check if agent is assigned to this parcel
    if (!parcel.assignedAgent || parcel.assignedAgent.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'You are not assigned to this parcel',
      });
    }

    // Update status
    parcel.status = status;
    await parcel.save();

    // Populate references
    await parcel.populate('sender', 'name email');
    await parcel.populate('assignedAgent', 'name email');

    res.status(200).json({
      success: true,
      message: 'Parcel status updated successfully',
      data: parcel,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating parcel status',
      error: error.message,
    });
  }
};

// Track parcel (Public - no auth needed)
const trackParcel = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate parcel ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid parcel ID',
      });
    }

    // Find parcel
    const parcel = await Parcel.findById(id)
      .populate('sender', 'name email')
      .populate('assignedAgent', 'name email');

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Parcel details retrieved successfully',
      data: parcel,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error tracking parcel',
      error: error.message,
    });
  }
};

module.exports = {
  createParcel,
  getMyParcels,
  getAgentParcels,
  getAllParcels,
  assignAgent,
  updateParcelStatus,
  trackParcel,
};
