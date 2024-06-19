import express from "express";
import cors from "cors";
import passport from "./passport/passport";
import session from "express-session";
import { PrismaClient, User } from "@prisma/client";
import registerRouter from "./routes/register";
import cookieParser from "cookie-parser";
import { verifyJWT } from "./middleware/verifyJWT";
import jwt from "jsonwebtoken";
import { Request, Response } from "express";

require('dotenv').config();
const app = express();

const prisma = new PrismaClient();
app.use(cookieParser());

app.use(cors({
  origin: process.env.FRONTEND_HOME_URL,
  credentials: true
}));

app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false } // Set secure to true if using HTTPS
}));

app.use(passport.initialize());
app.use(passport.session());

app.set("view engine", "pug");
app.set("views", __dirname + "/views");

async function connectToDatabase() {
  try {
    await prisma.$connect();
    console.log("Connected to the database");
  } catch (err) {
    console.error(err);
  }
}

app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] }));

app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/login' }),
  function (req, res) {
    // Successful authentication, redirect home.
    const token = jwt.sign({ user: req.user }, process.env.ACCESS_TOKEN_SECRET as string, { expiresIn: "1d" });
    res.cookie("token", token, { httpOnly: true });
    res.redirect(process.env.FRONTEND_REDIRECT_URL || '/profile');
  });

app.use('/login', (req, res) => {
  // res.render('login');
  res.redirect(process.env.FRONTEND_HOME_URL || '/login');
});

app.get('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    req.session.destroy((err) => {
      if (err) {
        return next(err);
      }
      res.redirect(process.env.FRONTEND_HOME_URL || '/login'); // Redirect to login after logout
    });
  });
});

app.get('/api/verify-token', verifyJWT, (req, res) => {
  // If the token is valid, the verifyJWT middleware will allow this function to run
  res.json({ message: 'Token is valid', user: (req as unknown as Request & { user: any }).user });
});


app.get('/api/user', verifyJWT, (req, res) => {
  if (req.isAuthenticated() && req.user) {
    console.log("Requested User: ", req.user);
    res.json(req.user);
  } else {
    res.status(401).json({ error: "User not authenticated" });
  }
});

app.get('/')

app.put('/api/update-user-info', verifyJWT, async (req: Request, res: Response) => {
  const { contact, gender, specialization } = req.body;

  try {
    // Get user ID from authenticated request
    if (req?.user) {
      const userId = (req.user as any)?.id as User['id'];

      // Update user in database using Prisma
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          contact,
          gender,
          specialization,
        },
      });

      const newToken = jwt.sign({ user: updatedUser }, process.env.ACCESS_TOKEN_SECRET as string, { expiresIn: "1d" });
      res.cookie("token", newToken, {
        httpOnly: true,
        sameSite: 'strict',
        secure: process.env.NODE_ENV === 'production', // Ensures cookies are sent only over HTTPS in production
      });

      res.json(updatedUser);
    } else {
      res.status(401).json({ error: "User not authenticated" });
    }
  } catch (error) {
    console.error('Error updating user info:', error);
    res.status(500).json({ error: 'Failed to update user info' });
  }
});


app.get('/profile', (req, res) => {
  if (req.isAuthenticated() && req.user) {
    res.render('profile', { user: req.user });
  } else {
    res.redirect('/login');
  }
});

app.use('/register', registerRouter);


app.listen(8080, () => {
  connectToDatabase();
  console.log("Server is running on port 8080");
});

async function disconnectFromDatabase() {
  await prisma.$disconnect();
  console.log("Disconnected from the database");
}

function generateNewToken(updatedUser: { id: number; username: string; email: string; googleId: string; picture: string | null; contact: string | null; gender: string | null; specialization: string | null; createdAt: Date; updatedAt: Date; }) {
  throw new Error("Function not implemented.");
}
