import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

export const handleNewUser = async (req: Request, res: Response): Promise<Response> => {
  const { user, pwd ,email } = req.body;
  if (!user || !pwd)
    return res.status(402).json({ message: "username or password missing." });

  try {
    const existingUser = await prisma.user.findUnique({ where: { email: user } });
    if (existingUser) {
      return res.status(409).json({ message: "User already exists." });
    }

    const hashedPwd = await bcrypt.hash(pwd, 10);
    const createdUser = await prisma.user.create({
      data: {
        username: user as string,
        password: hashedPwd as string,
        email: email as string,
        googleId: ""
      },
    });
    return res.status(200).json({ message: "User registered successfully", user: createdUser});
  } catch (err: any) {
    return res.status(500).json({ message: err.message });
  }
};