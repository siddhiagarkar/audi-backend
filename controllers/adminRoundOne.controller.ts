

import { ApiError } from "../utils/ApiError";
import { ApiResponse } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/AsyncHandler";
import { PrismaClient, Option, Role } from "@prisma/client";


const prisma = new PrismaClient();

export const fetchAllCandidates = asyncHandler(async (req, res) => {
  const candidates = await prisma.user.findMany({
    where: { role: Role.USER},
    select: {
      id: true,
      username: true,
      email: true,
      contact: true,
      round: true,
    },
  });
  res.status(200).json(new ApiResponse(200, candidates, "all candidates fetched succesfully.."));
});


