import express from "express";
import cors from "cors";
import passport from "./passport/passport";
import session from "express-session";
import { PrismaClient } from "@prisma/client";
import registerRouter from "./routes/register";

require('dotenv').config();
const app = express();
app.use(cors());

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


// app.get('/auth/google',
//   passport.authenticate('google', {
//     scope: [
//       'profile',
//       'email'
//     ]
//   })
// );

// app.use('/login', (req, res) => {
//   res.render('login');
// });

// app.get('/auth/google/callback',
//   passport.authenticate('google', { failureRedirect: '/login' }),
//   function (req, res) {
//     // Successful authentication, redirect home.
//     res.render('profile');
//   });

// app.use("/register", registerRouter);


app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] }));

app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/login' }),
  function (req, res) {
    // Successful authentication, redirect home.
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


app.get('/api/user', (req, res) => {
  if (req.isAuthenticated() && req.user) {
    console.log("Requested User: ",req.user);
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

app.use('/register', registerRouter);


app.listen(8080, () => {
  connectToDatabase();
  console.log("Server is running on port 8080");
});

async function disconnectFromDatabase() {
  await prisma.$disconnect();
  console.log("Disconnected from the database");
}