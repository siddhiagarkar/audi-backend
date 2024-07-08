import express from "express";
import passport from "../passport/passport";
import jwt from "jsonwebtoken";
require("dotenv").config();

const app = express();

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
    res.redirect('/profile');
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
            res.redirect(process.env.FRONTEND_HOME_URL || '/login');
        });
    });
});