import express from "express";
import passport from "../passport/passport";
import jwt from "jsonwebtoken";
import { PrismaClient} from "@prisma/client";
require("dotenv").config();

const app = express();

app.get(
  "/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

// app.get(
//   "/auth/google/callback",
//   passport.authenticate("google", { failureRedirect: "/login" }),
//   function (req, res) {
//     // Successful authentication, redirect home.
//     const token = jwt.sign(
//       { user: req.user },
//       process.env.ACCESS_TOKEN_SECRET as string,
//       { expiresIn: "1d" }
//     );
//     res.cookie("token", token, { httpOnly: true });
//     res.redirect(`${process.env.FRONTEND_REDIRECT_URL}?token=${token}`);
//   }
// );



app.get(
  "/auth/google/callback",
  passport.authenticate("google", { failureRedirect: "/login" }),
  async function (req, res) {
    try {
      const prisma = new PrismaClient();

      // ✅ Get latest user from DB using ID set in serializeUser
      const user = await prisma.user.findUnique({
        where: { id: (req.user as any).id },
      });

      if (!user) {
        return res.status(401).json({ message: "User not found in database after login." });
      }

      // ✅ Generate JWT with proper user data
      const token = jwt.sign(
        {
          id: user.id,
          email: user.email,
          role: user.role,
        },
        process.env.ACCESS_TOKEN_SECRET as string,
        { expiresIn: "1d" }
      );

      res.cookie("token", token, { httpOnly: true });

      // ✅ Redirect with token
      res.redirect(`${process.env.FRONTEND_REDIRECT_URL}?token=${token}`);
    } catch (err) {
      console.error("Callback error:", err);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }
);


app.use("/login", (req, res) => {
  // res.render('login');
  res.redirect("/profile");
});

app.get("/logout", (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    req.session.destroy((err) => {
      if (err) {
        return next(err);
      }
      res.redirect(process.env.FRONTEND_HOME_URL || "/login");
    });
  });
});


