import express from "express";
import cors from "cors";
import passport from "passport";
import session from "express-session";
import {PrismaClient} from "@prisma/client";
import registerRouter from "./routes/register";


const app = express();
app.use(cors());
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false } // Set secure to true if using HTTPS
}));

const prisma = new PrismaClient();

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
  passport.authenticate('google', { scope: ['profile','email'] }));
  
  app.use('/login', (req, res) => {
    res.render('login');  
  });
  app.get('/auth/google/callback', 
    passport.authenticate('google', { failureRedirect: '/login' }),
    function(req, res) {
      // Successful authentication, redirect home.
      res.render('profile');
      });
      
      // app.use("/register", registerRouter);

app.listen(8000, () => {
  connectToDatabase();
  console.log("Server is running on port 8000");
});

async function disconnectFromDatabase() {
  await prisma.$disconnect();
  console.log("Disconnected from the database");
}