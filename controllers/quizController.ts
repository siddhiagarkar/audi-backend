import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

interface AuthenticatedRequest extends Request {
    user?: {
        id: number;
        email: string;
    };
}

const getQuizzes = async (req: Request, res: Response): Promise<Response> => {
    const quizId = req.params.id;
    try {
        const quizzes = await prisma.question.findUnique({ where: { id: quizId as unknown as number } });
        return res.status(200).json({ quizzes });
    } catch (err: any) {
        return res.status(500).json({ message: err.message });
    }
};

const createQuizzes = async (req: AuthenticatedRequest, res: Response): Promise<Response> => {
    // const user = req.user;
    // if (!user) return res.status(401).json({ message: "User not authenticated." });

    try {
        const { question, options } = req.body;
        if (!question) return res.status(402).json({ message: "Question is missing." });

        const createdQuestion = await prisma.question.create({
            data: {
                description: question as string,
                options,
            },
        });

        return res.status(200).json({ message: "Question created successfully", question: createdQuestion });
    } catch (err: any) {
        return res.status(500).json({ message: err.message });
    }
};

const answerQuiz = async (req: AuthenticatedRequest, res: Response): Promise<Response> => {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "User not authenticated." });

    const { questionId, option } = req.body;
    if (!questionId) return res.status(402).json({ message: "questionId or option is missing." });

    try {
        const question = await prisma.question.findUnique({ where: { id: questionId } });
        if (!question) return res.status(404).json({ message: "Question not found." });

        const answer = await prisma.answer.create({
            data: {
                option,
                description: question.description,
                questionId: questionId,
                userId: user.id,
            },
        });

        return res.status(200).json({ message: "Answer submitted successfully", answer });
    } catch (err: any) {
        return res.status(500).json({ message: err.message });
    }
};

export { getQuizzes, createQuizzes, answerQuiz };
