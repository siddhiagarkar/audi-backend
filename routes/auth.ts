import express from "express";
import passport from "../passport/passport";
import jwt, { Secret } from "jsonwebtoken";
import { Router } from "express";
import { Role } from "../types";


const router = Router();
require("dotenv").config();

router.get('/google',
    passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get('/google/callback',
    passport.authenticate('google', { failureRedirect: '/' }),
    function (req, res) {
        // Successful authentication, redirect home.
        const token = jwt.sign({ user: req.user }, process.env.ACCESS_TOKEN_SECRET as string, { expiresIn: "1d" });
        res.cookie("token", token, { httpOnly: true });
        const secretKey = process.env.ACCESS_TOKEN_SECRET as Secret;
        const decodedToken: any = jwt.verify(token, secretKey);

        const role = decodedToken.user.role as Role;
        if (role == "ADMIN") {
            res.redirect(process.env.FRONTEND_ADMIN_REDIRECT_URL || '/admin/profile');
        } else {
            res.redirect(process.env.FRONTEND_REDIRECT_URL || '/profile');
        }
    });

router.get('/logout', (req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        req.session.destroy((err) => {
            if (err) {
                return next(err);
            }
            res.redirect(process.env.FRONTEND_HOME_URL || '/login');
        });
    });
});

export default router;