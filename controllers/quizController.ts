// import { Request, Response } from "express";
// import { PrismaClient } from "@prisma/client";

// const prisma = new PrismaClient();

// const getQuizzes = async (req: Request, res: Response): Promise<Response> => {
//     try {
//         const quizzes = await prisma.question.findMany();
//         return res.status(200).json({ quizzes });
//     } catch (err: any) {
//         return res.status(500).json({ message: err.message });
//     }
// };

// const createQuizes = async (req: Request, res: Response): Promise<Response> => {
//     const user = req.user;
//     console.log(user);
//     if (!user) return res.status(401).json({ message: "User not authenticated." });
//     const member = await prisma.member.findUnique({ where: { email: user.email } });
//     if (!member) return res.status(404).json({ message: "Member not found." });
//     const { question, options, correctOption } = req.body;
//     if (!question)
//         return res.status(402).json({ message: "question is missing." });
//     try {
//         const createdQuestion = await prisma.question.create({
//             data: {
//                 description: question as string,
//                 options,
//                 correctOption,
//                 author: {
//                     connect: {
//                         id: member.id,
//                     },
//                 },
//             },
//         });
//         return res.status(200).json({ message: "Question created successfully", question: createdQuestion });
//     } catch (err: any) {
//         return res.status(500).json({ message: err.message });
//     }
// };

// const answerQuiz = async (req: Request, res: Response): Promise<Response> => {
//     const user = req.user;
//     if (!user) return res.status(401).json({ message: "User not authenticated." });
//     const { questionId, option } = req.body;
//     if (!questionId || !option)
//         return res.status(402).json({ message: "questionId or option is missing." });
//     try {
//         const question = await prisma.question.findUnique({ where: { id: questionId } });
//         if (!question) return res.status(404).json({ message: "Question not found." });
//         const answer = await prisma.answer.create({
//             data: {
//                 option,
//                 question: {
//                     connect: {
//                         id: questionId,
//                     },
//                 },
//                 user: {
//                     connect: {
//                         id: user.id ,
//                     },
//                 },
//             },
//         });
//         return res.status(200).json({ message: "Answer submitted successfully", answer });
//     } catch (err: any) {
//         return res.status(500).json({ message: err.message });
//     }
// }

// export { getQuizzes, createQuizes, answerQuiz };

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
    try {
        const quizzes = await prisma.question.findMany();
        return res.status(200).json({ quizzes });
    } catch (err: any) {
        return res.status(500).json({ message: err.message });
    }
};

const createQuizzes = async (req: AuthenticatedRequest, res: Response): Promise<Response> => {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "User not authenticated." });

    try {
        const member = await prisma.member.findUnique({ where: { email: user.email } });
        if (!member) return res.status(404).json({ message: "Member not found." });

        const { question, options, correctOption } = req.body;
        if (!question) return res.status(402).json({ message: "Question is missing." });

        const createdQuestion = await prisma.question.create({
            data: {
                description: question as string,
                options,
                correctOption,
                author: {
                    connect: {
                        id: member.id,
                    },
                },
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
    if (!questionId || !option) return res.status(402).json({ message: "questionId or option is missing." });

    try {
        const question = await prisma.question.findUnique({ where: { id: questionId } });
        if (!question) return res.status(404).json({ message: "Question not found." });

        const answer = await prisma.answer.create({
            data: {
                answer: option,
                question: {
                    connect: {
                        id: questionId,
                    },
                },
                author: {
                    connect: {
                        id: user.id,
                    },
                },
                user: {
                    connect: {
                        id: user.id,
                    }
                }
            },
        });

        return res.status(200).json({ message: "Answer submitted successfully", answer });
    } catch (err: any) {
        return res.status(500).json({ message: err.message });
    }
};

export { getQuizzes, createQuizzes, answerQuiz };
