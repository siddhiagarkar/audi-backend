import { ApiError } from "../utils/ApiError";
import { ApiResponse } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/AsyncHandler";
import { PrismaClient, Option, Role } from "@prisma/client";

const prisma = new PrismaClient();

//fetching all the user with role User
export const fetchAllCandidates = asyncHandler(async (req, res) => {
  const candidates = await prisma.user.findMany({
    where: { role: Role.USER },
    select: {
      id: true,
      username: true,
      email: true,
      contact: true,
      round: true,
    },
  });
  res
    .status(200)
    .json(
      new ApiResponse(200, candidates, "all candidates fetched succesfully..")
    );
});

// getting candidate response of round one based on candidate id
export const getCandidateResponses = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const responses = await prisma.answer.findMany({
    where: { userId: Number(userId) },
    include: {
      // question: true,
      option: true,
    },
  });

  res
    .status(200)
    .json(new ApiResponse(200, responses, "responses fetched successfully.."));
});

//submitting evaulation of candidate by member/admin
export const submitEvaluation = asyncHandler(async (req, res) => {
  const { auditionRoundId, panel, remarks, finalSelection, evaluatedBy } =
    req.body;

  if (typeof evaluatedBy !== "string" || !evaluatedBy.trim()) {
    throw new ApiError(400, "`evaluatedBy` must be a non-empty string");
  }

  const review = await prisma.review.create({
    data: {
      auditionRoundId,
      panel,
      remarks,
      evaluatedBy,
    },
  });

  await prisma.auditionRound.update({
    where: { id: auditionRoundId },
    data: { finalSelection },
  });

  res
    .status(200)
    .json(new ApiResponse(200, { review }, "Evaluation submitted"));
});

export const getPanelWiseStats = asyncHandler(async (req, res) => {});

export const getCandidateProgress = asyncHandler(async (req, res) => {});
