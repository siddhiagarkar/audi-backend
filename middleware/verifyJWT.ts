import jwt, { Secret } from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";
import { Role } from "../types";
require("dotenv").config();

// Helper to extract token
const getTokenFromCookies = (req: Request): string | undefined => {
  return req.cookies?.token;
};

// Middleware to verify general JWT
export const verifyJWT = (req: Request, res: Response, next: NextFunction) => {
  const token = getTokenFromCookies(req);

  if (!token) {
    return res.status(401).json({ message: "Unauthorized: Missing token" });
  }

  jwt.verify(token, process.env.ACCESS_TOKEN_SECRET as Secret, (err: any, decoded: any) => {
    if (err) {
      console.error("JWT verification error:", err);
      return res.status(403).json({ message: "Forbidden: Invalid token" });
    }

    (req as Request & { user: any }).user = decoded.user;
    next();
  });
};


// Middleware to verify ADMIN role
export const verifyAdmin = (req: Request, res: Response, next: NextFunction) => {
  const token = getTokenFromCookies(req);

  if (!token) {
    return res.status(401).json({ message: "Unauthorized: Missing token" });
  }

  try {
    const decodedToken: any = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET as Secret);
    const role = decodedToken.user.role as Role;

    if (role !== "ADMIN") {
      res.clearCookie("token");
      return res.status(403).json({ message: "Forbidden: Admins only." });
    }

    (req as Request & { user: any }).user = decodedToken.user;
    next();
  } catch (error) {
    return res.status(403).json({ message: "Forbidden: Invalid token" });
  }
};

// Middleware to verify MEMBER role
export const verifyMember = (req: Request, res: Response, next: NextFunction) => {
  const token = getTokenFromCookies(req);

  if (!token) {
    return res.status(401).json({ message: "Unauthorized: Missing token" });
  }

  try {
    const decodedToken: any = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET as Secret);
    const role = decodedToken.user.role as Role;

    if (role !== "MEMBER") {
      res.clearCookie("token");
      return res.status(403).json({ message: "Forbidden: Members only." });
    }

    (req as Request & { user: any }).user = decodedToken.user;
    next();
  } catch (error) {
    return res.status(403).json({ message: "Forbidden: Invalid token" });
  }
};
