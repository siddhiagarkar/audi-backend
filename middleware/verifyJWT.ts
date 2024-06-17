// import jwt, { Secret } from "jsonwebtoken";
// import { Request, Response, NextFunction } from "express";
// require("dotenv").config();

// export const verifyJWT = (req: Request, res: Response, next: NextFunction) => {
//   const authHeader = req.headers["authorization"];
//   if (!authHeader) return res.sendStatus(401);
//   console.log(authHeader);
//   const token = authHeader.split(" ")[1];
//   jwt.verify(token, process.env.ACCESS_TOKEN_SECRET as Secret, (err: any, decoded: any) => {
//     if (err) return res.status(403).send();
//     (req as Request & { user: string }).user = decoded.username;
//     next();
//   });
// };

import jwt, { Secret } from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";
require("dotenv").config();

export const verifyJWT = (req: Request, res: Response, next: NextFunction) => {
  const cookies = req.headers.cookie;
  
  const token = cookies?.split('; ').find((cookie: string) => cookie.startsWith('token='))?.slice(6);
  
  if (!token) {
    return res.status(401).json({ message: 'Unauthorized: Missing token' });
  }

  jwt.verify(token, process.env.ACCESS_TOKEN_SECRET as Secret, (err: any, decoded: any) => {
    if (err) {
      console.error('JWT verification error:', err);
      return res.status(403).json({ message: 'Forbidden: Invalid token' });
    }
    (req as Request & { user: string }).user = decoded.user;
    next();
  });
};
