import jwt, { Secret } from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";
require("dotenv").config();
import { Role } from "../types";

export const verifyJWT = (req: Request, res: Response, next: NextFunction) => {
  const cookies = req.headers.cookie;

  const token = cookies
    ?.split("; ")
    .find((cookie: string) => cookie.startsWith("token="))
    ?.slice(6);

  if (!token) {
    return res.status(401).json({ message: "Unauthorized: Missing token" });
  }

  jwt.verify(
    token,
    process.env.ACCESS_TOKEN_SECRET as Secret,
    (err: any, decoded: any) => {
      if (err) {
        console.error("JWT verification error:", err);
        return res.status(403).json({ message: "Forbidden: Invalid token" });
      }
      (req as Request & { user: string }).user = decoded.user;
      next();
    }
  );
};

export const verifyAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.headers.cookie) {
    return res.status(400).json({
      message: "Cookies not found.",
    });
  }

  const cookies = req.headers.cookie;
  const token = cookies
    .split("; ")
    .find((cookie: string) => cookie.startsWith("token="))
    ?.split("=")[1];

  if (!token) {
    return res.status(401).json({ message: "Unauthorized: Missing token" });
  }

  try {
    const secretKey = process.env.ACCESS_TOKEN_SECRET as Secret;
    const decodedToken: any = jwt.verify(token, secretKey);

    const role = decodedToken.user.role as Role;

    if (role !== "ADMIN") {
      res.clearCookie("token");
      return res.status(401).json({
        message: "Unauthorized.",
      });
    }

    next();
  } catch (error) {
    return res.status(401).json({ message: "Unauthorized: Invalid token" });
  }
};

export const verifyMember = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.headers.cookie) {
    return res.status(400).json({
      message: "Cookies not found.",
    });
  }

  const cookies = req.headers.cookie;
  const token = cookies
    .split("; ")
    .find((cookie: string) => cookie.startsWith("token="))
    ?.split("=")[1];

  if (!token) {
    return res.status(401).json({ message: "Unauthorized: Missing token" });
  }

  try {
    const secretKey = process.env.ACCESS_TOKEN_SECRET as Secret;
    const decodedToken: any = jwt.verify(token, secretKey);

    const role = decodedToken.user.role;

    if (role !== "MEMBER") {
      res.clearCookie("token");
      return res.status(401).json({
        message: "Unauthorized.",
      });
    }

    next();
  } catch (error) {
    return res.status(401).json({ message: "Unauthorized: Invalid token" });
  }
};
