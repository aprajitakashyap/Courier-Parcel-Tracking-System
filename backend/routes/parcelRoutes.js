const express = require('express');
const {
  createParcel,
  getMyParcels,
  getAgentParcels,
  getAllParcels,
  assignAgent,
  updateParcelStatus,
  trackParcel,
} = require('../controllers/parcelController');
const { verifyToken } = require('../middleware/auth');
const { customerOnly, adminOnly, agentOnly } = require('../middleware/roles');

const router = express.Router();

// Public route - no authentication needed
router.get('/track/:id', trackParcel);

// Protected routes - require authentication
router.post('/create', verifyToken, customerOnly, createParcel);
router.get('/my', verifyToken, customerOnly, getMyParcels);

// Admin routes
router.get('/all', verifyToken, adminOnly, getAllParcels);
router.put('/assign/:id', verifyToken, adminOnly, assignAgent);

// Agent routes
router.get('/agent', verifyToken, agentOnly, getAgentParcels);
router.put('/status/:id', verifyToken, agentOnly, updateParcelStatus);

module.exports = router;
