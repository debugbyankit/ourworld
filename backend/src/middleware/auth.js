import jwt from "jsonwebtoken";
import prisma from "../utils/prisma.js";

export function authenticate(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) return res.status(401).json({ error: "Unauthorized" });

  try {
    const decoded = jwt.verify(auth.slice(7), process.env.JWT_SECRET);
    req.user = decoded;
    prisma.user.update({
      where: { id: decoded.userId },
      data: { lastSeenAt: new Date() },
    }).catch(() => { }); // silent — don't block the request
    next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") return res.status(403).json({ error: "Admin only" });
  next();
}
