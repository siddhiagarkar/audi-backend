import { Request, Response } from "express";
import { PrismaClient, Options } from "@prisma/client";

const prisma = new PrismaClient();

interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    email: string;
  };
}

const getQuizzes = async (req: Request, res: Response): Promise<Response> => {
  const quizId = parseInt(req.params.id, 10);
  if (isNaN(quizId)) {
    return res.status(400).json({ message: "Invalid quiz ID." });
  }

  try {
    const quiz = await prisma.question.findUnique({ where: { id: quizId } });
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found." });
    }
    return res.status(200).json({ quiz });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ message: err.message });
  }
};

const createQuizzes = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> => {
  const { question, options } = req.body;

  if (!question) {
    return res.status(400).json({ message: "Question is missing." });
  }

  if (options && !Array.isArray(options)) {
    return res.status(400).json({ message: "Options should be an array." });
  }

  try {
    const createdQuestion = await prisma.question.create({
      data: {
        description: question as string,
        options: options as Options[],
      },
    });

    return res.status(201).json({
      message: "Question created successfully",
      question: createdQuestion,
    });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ message: err.message });
  }
};

const answerQuiz = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> => {
  const user = req.user;
  if (!user) {
    return res.status(401).json({ message: "User not authenticated." });
  }

  const { questionId, option, ans } = req.body;

  if (!questionId || (!option && !ans)) {
    return res
      .status(400)
      .json({ message: "Question ID and answer/option are required." });
  }

  const existingAnswer = await prisma.answer.findFirst({
    where: {
      userId: user.id,
      questionId: questionId,
    },
  });
  if (existingAnswer) {
    return res
      .status(409)
      .json({ message: "You have already answered this question." });
  }

  try {
    const question = await prisma.question.findUnique({
      where: { id: questionId },
    });
    if (!question) {
      return res.status(404).json({ message: "Question not found." });
    }

    const answer = await prisma.answer.create({
      data: {
        option: option as Options,
        description: ans as string,
        questionId: questionId,
        userId: user.id,
      },
    });

    return res
      .status(201)
      .json({ message: "Answer submitted successfully", answer });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ message: err.message });
  }
};

export { getQuizzes, createQuizzes, answerQuiz };
