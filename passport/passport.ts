import passport from "passport";
import { PrismaClient } from "@prisma/client";
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
const prisma = new PrismaClient();
require('dotenv').config();

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID!,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    callbackURL: "/auth/google/callback"
    },
    async (accessToken:any, refreshToken:any, profile:any, done:any) => {
        const existingUser = await prisma.user.findUnique({ where: {email: profile.emails[0].value} });
        if (existingUser) {
            return done(null, existingUser);
        }else{
        const user = prisma.user.create({
            data: {
              googleId: profile.id,
              username: profile.displayName,
              email: profile.emails[0].value,
            },
          });
        return done(null, user);
        }
    }
));

passport.serializeUser((user:any, done:any) => {
    done(null, user.id);
});

passport.deserializeUser(async (id:any, done:any) => {
    const user = await prisma.user.findUnique({
        where: { id }
    });
    done(null, user);
});