const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
require("dotenv").config();

const userRouter = require("./routes/user");
const blogRouter = require("./routes/blog");
const Blog = require("./models/blog");

const app = express();
const port = process.env.PORT || 3000;

/* =========================
   MongoDB Connection
========================= */
mongoose
  .connect(process.env.MONGO_URI, {
    dbName: "youtube-blog",
  })
  .then(() => {
    console.log("✅ MongoDB connected");
    app.listen(port, () => {
      console.log(`🚀 Server running on http://localhost:${port}`);
    });
  })
  .catch((err) => console.error("❌ MongoDB connection error:", err));

/* =========================
   View Engine
========================= */
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

/* =========================
   Middlewares
========================= */
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use(
  session({
    secret: "blogify_secret_key",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 }, // 1 day
  })
);

/* =========================
   Make user available globally
========================= */
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

/* =========================
   HOME ROUTE
========================= */
app.get("/", async (req, res) => {
  try {
    const blogs = await Blog.find({})
      .populate("createdBy", "fullName")
      .sort({ createdAt: -1 })
      .lean();

    res.render("home", { blogs });
  } catch (err) {
    console.error(err);
    res.render("home", { blogs: [] });
  }
});

/* =========================
   Routes
========================= */
app.use("/user", userRouter);
app.use("/blog", blogRouter);