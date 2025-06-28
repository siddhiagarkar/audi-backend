import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const Round2UserData = async (req: Request, res: Response): Promise<Response> => {
  const { taskAlloted, taskLink, addOns, status } = req.body;
  const user = req.user as { id: number }; 

  if (!taskAlloted || !taskLink || !status) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const entry = await prisma.roundTwo.create({
      data: {
        taskAlloted,
        taskLink,
        status,
        addOns,
        userId: user.id,
      }
    });

    return res.status(201).json({ message: 'Round2 entry created successfully', entry });
  } catch (err) {
    console.error('[Round2 Create Error]', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
};
