import express from "express";
import routers from "../src/routes/router.mjs";
import cookieParser from "cookie-parser";
import session from "express-session";
import { Strategy as localStrategy } from "passport-local";
import passport from "passport";
// import { users } from "../src/utils/constants.mjs";
import mongoose from "mongoose";
import { User } from "../src/Mongoose/Schema/user.mjs";
import { comparePassword } from "./utils/helper.mjs";
import { Strategy as GoogleStrategy } from "passport-google-oauth20"
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cookieParser("Node js"));

mongoose
  .connect("mongodb://localhost/game")
  .then(() => console.log("DB Connected"))
  .catch((err) => console.log(`Error : ${err}`));

app.use(
  session({
    secret: "playstation",
    saveUninitialized: false,
    resave: false,
    cookie: {
      maxAge: 60000 * 60,
    },
  }),
);
app.use(passport.initialize());
app.use(passport.session());

passport.use(
  new localStrategy(
    { usernameField: "user_name", passwordField: "password" },
    async (user_name, password, done) => {
      // const user = users.find((user) => user.user_name == user_name);
      try {
        const user = await User.findOne({ user_name: user_name });
        if (!user) {
          return done(null, false, { message: "Invalied User" });
        }
        if (comparePassword(password, user.password)) {
          return done(null, false, { message: "Invalied password" });
        }
        return done(null, user);
      } catch (err) {
        return done(err, false);
      }
    },
  ),
);

passport.use(
  new GoogleStrategy(
    {
      clientID:process.env.GOOGLE_CLIENT_ID ,
      clientSecret:process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "/auth/google/cb",
    },
    async function (accessToken, refreshToken, profile, done) {
      try {
        const user = await User.findOne({ googleId: profile.id });
        if (user) {
          return done(null, user);
        }
        const email = profile.emails?.[0]?.value;
        const newUser = await User.create({
          user_name: profile.displayName,
          googleId: profile.id,
          email,
        });
        return done(null, newUser);
      } catch (err) {
        return done(null, err);
      }
    },
  ),
);

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  // const user = users.find((u) => u.id === id);
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    console.log(err);
    done(err, false);
  }
  // done(null, user || false);
});

app.use(routers);

const PORT = 3000;

app.get("/", (req, res) => {
  res.cookie("User", "Admin", { maxAge: 60000 * 60, signed: true });
  // console.log(req.session);
  console.log(req.session.id);
  req.sessionStore.get(req.session.id, (err, sessionsData) => {
    if (err) {
      console.log(err);
    } else {
      console.log(sessionsData);
    }
  });
  res.send({ msg: "Roots" });
});

app.post("/login", (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) {
      return next(err);
    }
    if (!user) {
      return res.status(401).json({
        message: info?.message || "login Failed",
      });
    }
    req.logIn(user, (err) => {
      if (err) return next(err);
      return res.json({
        message: "login Sucessfully",
        user: {
          id: user.id,
          user_name: user.user_name,
          password: user.password,
        },
      });
    });
  })(req, res, next);
});

app.get(
  "/auth/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
  }),
);

app.get("/auth/google/cb", passport.authenticate("google", {
  failureRedirect: "/",
  session: true,
}),
  (req, res) => {
    res.send({ msg: " Google login Sucessfully", user: req.user });
  });

app.listen(PORT, () => {
  console.log(`App is Running on the port ${PORT}`);
})

//localhost:3000/api/users?filter=user_name&value=ve
