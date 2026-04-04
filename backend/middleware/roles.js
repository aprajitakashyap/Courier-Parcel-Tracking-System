// Role-based access control middleware

// Only admin can access
const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin role required.',
    });
  }
  next();
};

// Only customer can access
const customerOnly = (req, res, next) => {
  if (req.user.role !== 'customer') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Customer role required.',
    });
  }
  next();
};

// Only agent can access
const agentOnly = (req, res, next) => {
  if (req.user.role !== 'agent') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Delivery agent role required.',
    });
  }
  next();
};

// Admin or Agent can access
const adminOrAgent = (req, res, next) => {
  if (req.user.role !== 'admin' && req.user.role !== 'agent') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin or Agent role required.',
    });
  }
  next();
};

module.exports = { adminOnly, customerOnly, agentOnly, adminOrAgent };
