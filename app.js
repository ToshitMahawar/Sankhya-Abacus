const express = require("express");
const app = express();
const path = require("path");
const engine = require("ejs-mate");
const Question = require("./models/Question");
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const User = require("./models/user");  
const session = require("express-session");
const flash = require("connect-flash");
const userRouter = require("./routes/user");
const answerRouter = require("./routes/answers");
const connectDatabase = require("./database/connect");

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.static(path.join(__dirname,"public")));
app.use(express.urlencoded({extended : true}));
app.use(express.json());
app.engine("ejs", engine);
app.set("view engine", "ejs");
app.set("trust proxy", 1);

const sessionOptions = {
  secret: process.env.SESSION_SECRET || "local-development-secret",
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax"
  }
};

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());
app.use("/", userRouter);
app.use("/answers", answerRouter);

app.use((req,res,next)=>{
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  next(); 
});

 

// app.get("/demouser",async(req,res)=>{
//   let fakeUser = new User({
//     username : "Delta-student", 
//     email : "demo@example.com"
// });
//   let registeredUser = await User.register(fakeUser,"HelloWorld");
//   res.send(registeredUser);
// });

//index route
app.get("/posts",(req,res)=>{
    res.render("Route/index.ejs");
});

//abacus body route
app.get("/abacus",(req,res)=>{
    res.render("abacus/abacus.ejs");
});
//Practice route
app.get("/abacus/practice",(req,res)=>{
    res.render("Route/practice.ejs");
});

app.get("/practice/new",(req,res)=>{
    res.render("Route/new.ejs");
});

app.get("/Abacus/Sankhya",(req,res)=>{
    res.render("Route/Sankhya.ejs");
});

connectDatabase()
  .then(() => {
    const port = process.env.PORT || 8080;
    app.listen(port, "0.0.0.0", () => {
      console.log(`Server running on port ${port}`);
    });
  })
  .catch((error) => {
    console.error("Error connecting to MongoDB:", error);
    process.exitCode = 1;
  });

