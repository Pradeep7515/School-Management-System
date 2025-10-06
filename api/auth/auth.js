const jwt = require("jsonwebtoken");
// Roles: SCHOOL, STUDENT, TEACHER
const authMiddleware = (roles = []) => {
  return (req, res, next) => {
    try {
      // Allow CORS preflight through
      if (req.method === "OPTIONS") return next();

      const authHeader = req.header("Authorization");
      const bearerToken = authHeader?.startsWith("Bearer ")
        ? authHeader.slice(7)
        : undefined;
      const cookieToken = req.cookies?.token || req.cookies?.accessToken;
      const token = bearerToken || cookieToken;

      if (!token) {
        return res
          .status(401)
          .json({ success: false, message: "No token, Authorization denied" });
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;

      if (roles.length > 0 && !roles.includes(req.user.role)) {
        return res
          .status(403)
          .json({ success: false, message: "Accesss Denied." });
      }

      return next();
    } catch (error) {
      return res.status(401).json({ success: false, message: "Invalid token" });
    }
  };
};

module.exports = authMiddleware;
