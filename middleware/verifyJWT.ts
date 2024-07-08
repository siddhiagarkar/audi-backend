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


export const verifyAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (!req.headers.cookie) {
    res.status(400).json({
      message: 'Cookies not found.'
    })
    return
  }
  const cookie = req.headers.cookie
    .split('; ')
    .find((c) => c.startsWith('member='))

  if (!cookie) {
    res.status(400).json({
      message: 'Relevant cookie not found, please login.'
    })
    return
  }

  const [password] = new Buffer(
    decodeURIComponent(cookie.split('=')[1]), 'base64'
  ).toString();

  // let isMember = true
  // isMember = process.env.ADMIN_PASSWORD === password && isMember
  // if (!isMember) {
  //   res.clearCookie('member')
  //   res.status(401).json({
  //     message: 'Unauthorized.'
  //   })
  //   return
  // }

  next()
}