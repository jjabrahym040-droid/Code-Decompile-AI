import 'express';

declare module 'express' {
  interface Request {
    isAuthenticated: () => boolean;
    user?: { id: string; email: string };
  }
}
