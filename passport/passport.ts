import passport from "passport";
import { PrismaClient, Role } from "@prisma/client";
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import dotenv from "dotenv";
import { verifyEmail } from "../controllers/verifyEmail";

dotenv.config();

const prisma = new PrismaClient();

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID!,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
  callbackURL: "/auth/google/callback",
  passReqToCallback: true,
},
  async (req, accessToken: any, refreshToken: any, profile: any, done: any) => {
    try {
      console.log("Profile:", profile)
      const userEmail = profile.emails[0].value;
      //Institute email validation
      if (!verifyEmail(userEmail)) {
        // Invalid email format
        return done(null, false, { message: "You are not a first-year student at NIT Durgapur." });
      }

      let existingUser = await prisma.user.findUnique({
        where: { email: userEmail }
      });



      if (existingUser) {
        console.log("Existing User:", existingUser);
        if (userEmail === process.env.ADMIN_EMAIL) {
          existingUser = await prisma.user.update({
            where: { id: existingUser.id },
            data: { role: Role.ADMIN },
          });
        }
        return done(null, existingUser);
      } else {
        let user: any;
        if (userEmail === process.env.ADMIN_EMAIL) {
          user = await prisma.user.create({
            data: {
              googleId: profile.id,
              username: profile.displayName,
              picture: profile.photos[0].value,
              email: userEmail,
              role: Role.ADMIN,
            },
          });
          console.log("New Admin:", user);
          return done(null, user);
        }
        user = await prisma.user.create({
          data: {
            googleId: profile.id,
            username: profile.displayName,
            picture: profile.photos[0].value,
            email: userEmail,
          },
        });
        console.log("New User:", user);
        return done(null, user);
      }
    } catch (err) {
      console.error("Error creating user:", err);
      return done(err, null);
    }
  }
));

passport.serializeUser((user: any, done: any) => {
  done(null, user.id);
});

passport.deserializeUser(async (id: any, done: any) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id },
    });
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});


export default passport