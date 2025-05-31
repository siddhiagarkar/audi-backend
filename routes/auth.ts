import express from "express";
import passport from "../passport/passport";
import jwt, { Secret } from "jsonwebtoken";
import { Router } from "express";
import { Role } from "../types";

const router = Router();
require("dotenv").config();

// GOOGLE AUTH ENTRY POINT
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false, // ✅ No session
  })
);

// GOOGLE AUTH CALLBACK
router.get(
  "/google/callback",
  passport.authenticate("google", { failureRedirect: "/", session: false }),
  function (req, res) {
    const token = jwt.sign(
      { user: req.user },
      process.env.ACCESS_TOKEN_SECRET as string,
      { expiresIn: "1d" }
    );
    res.cookie("token", token, { httpOnly: true });

    const role = (req.user as any).role;
    if (role === "ADMIN") {
      res.redirect(process.env.FRONTEND_ADMIN_REDIRECT_URL || "/admin/profile");
    } else {
      res.redirect(process.env.FRONTEND_REDIRECT_URL || "/profile");
    }
  }
);


// LOGOUT
router.get("/logout", (req, res) => {
  // ✅ Clear token cookie
  res.clearCookie("token");

  // ✅ If using sessions somewhere else (optional), destroy session
  const reqWithSession = req as typeof req & { session?: any };
  if (reqWithSession.session) {
    reqWithSession.session.destroy(() => {
      res.redirect(process.env.FRONTEND_HOME_URL || "/login");
    });
  } else {
    res.redirect(process.env.FRONTEND_HOME_URL || "/login");
  }
});


import { verifyJWT } from "../middleware/verifyJWT";

router.get("/verify", verifyJWT, (req, res) => {
  res.status(200).json({ user: req.user });
});

export default router;
