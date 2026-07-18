import type { RequestHandler } from "express";

/**
 * Attaches isAuthenticated() and req.user from the session.
 * Must run after session middleware.
 */
export const authMiddleware: RequestHandler = (req, _res, next) => {
  req.isAuthenticated = () => !!req.session?.userId;
  if (req.session?.userId) {
    req.user = { id: req.session.userId, email: req.session.email };
  }
  next();
};
