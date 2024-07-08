import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import bcrypt from "bcrypt";
require("dotenv").config();

const prisma = new PrismaClient();

export const handleNewMember = async (req: Request, res: Response): Promise<Response> => {
  const { user, pwd, email } = req.body;
  if (!user || !pwd)
    return res.status(402).json({ message: "username or password missing." });
  if (pwd !== process.env.ADMIN_PASSWORD) return res.status(401).json({ message: "Wrong password!" });

  try {
    const existingMember = await prisma.user.findUnique({ where: { email: req.body.email } });
    if (existingMember) {
      const cookie = Buffer.from(`${pwd}`).toString('base64');
      res.cookie("member", cookie, { httpOnly: true });
      return res.status(200).json({ message: "Member logged-in" });
    }

    const createdMember = await prisma.user.create({
      data: {
        username: user as string,
        email: email as string,
        googleId: "",
        role: "MEMBER",
      },
    });
    const cookie = Buffer.from(`${pwd}`).toString('base64');
    res.cookie("member", cookie, { httpOnly: true });
    return res.status(200).json({ message: "Member registered successfully", user: createdMember });
  } catch (err: any) {
    return res.status(500).json({ message: err.message });
  }
};