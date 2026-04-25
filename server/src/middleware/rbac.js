// Role-based access control middleware

export const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const userRole = req.user.role || 'user';
    
    if (Array.isArray(roles)) {
      if (!roles.includes(userRole)) {
        return res.status(403).json({ 
          message: 'Insufficient permissions',
          required: roles,
          current: userRole
        });
      }
    } else if (roles !== userRole) {
      return res.status(403).json({ 
        message: 'Insufficient permissions',
        required: roles,
        current: userRole
      });
    }

    next();
  };
};

// Predefined role checkers
export const requireAdmin = requireRole(['admin']);
export const requireUserOrAdmin = requireRole(['user', 'admin']);

// Resource ownership checker
export const requireOwnership = (resourceIdParam = 'id') => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Authentication required' });
      }

      // Admin can access any resource
      if (req.user.role === 'admin') {
        return next();
      }

      const resourceId = req.params[resourceIdParam];
      const userId = req.user.sub;

      // Check if user owns the resource
      // This would need to be implemented based on your specific resource model
      // For now, we'll assume the user can only access their own resources
      if (resourceId !== userId.toString()) {
        return res.status(403).json({ message: 'Access denied: resource ownership required' });
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
