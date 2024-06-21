import express from "express";
import cors from "cors";
import passport from "./passport/passport";
import session from "express-session";
import { PrismaClient } from "@prisma/client";
import registerRouter from "./routes/register";
import authRouter from "./routes/auth";
import cookieParser from "cookie-parser";
import { verifyJWT } from "./middleware/verifyJWT";
import jwt from "jsonwebtoken";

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


async function connectToDatabase() {
  try {
    await prisma.$connect();
    console.log("Connected to the database");
  } catch (err) {
    console.error(err);
  }
}

app.get('/api/user', verifyJWT, (req, res) => {
  if (req.isAuthenticated() && req.user) {
    console.log("Requested User: ", req.user);
    res.json(req.user);
  } else {
    res.status(401).json({ error: "User not authenticated" });
  }
});

app.get('/profile', (req, res) => {
  if (req.isAuthenticated() && req.user) {
    res.render('profile', { user: req.user });
  } else {
    res.redirect('/login');
  }
});

app.use('/auth', authRouter);
app.use('/admin/login', registerRouter);


app.listen(8080, () => {
  connectToDatabase();
  console.log("Server is running on port 8080");
});

async function disconnectFromDatabase() {
  await prisma.$disconnect();
  console.log("Disconnected from the database");
}