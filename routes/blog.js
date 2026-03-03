const { Router } = require("express");
const Blog = require("../models/blog");
const multer = require("multer");
const path = require("path");

const router = Router();

/* ==============================
   MULTER STORAGE CONFIG
================================ */
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "public/uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

/* ==============================
   SHOW ADD PAGE
================================ */
router.get("/add", (req, res) => {
  if (!req.session.user) return res.redirect("/user/signin");

  res.render("addBlog", {
    user: req.session.user,
  });
});

/* ==============================
   CREATE BLOG
================================ */
router.post("/add", upload.single("coverImage"), async (req, res) => {
  if (!req.session.user) return res.redirect("/user/signin");

  await Blog.create({
    title: req.body.title,
    content: req.body.content,
    coverImageURL: req.file ? req.file.filename : "",
    createdBy: req.session.user._id,
  });

  res.redirect("/");
});

/* ==============================
   DELETE BLOG
================================ */
router.post("/delete/:id", async (req, res) => {
  if (!req.session.user) return res.redirect("/user/signin");

  const blog = await Blog.findById(req.params.id);
  if (!blog) return res.redirect("/");

  // Only owner can delete
  if (blog.createdBy.toString() !== req.session.user._id.toString()) {
    return res.redirect("/");
  }

  await Blog.findByIdAndDelete(req.params.id);
  res.redirect("/");
});

router.post("/like/:id", async (req, res) => {
  if (!req.session.user) return res.json({ success: false });

  const blog = await Blog.findById(req.params.id);
  if (!blog) return res.json({ success: false });

  const userId = req.session.user._id;

  const alreadyLiked = blog.likedBy.includes(userId);

  if (alreadyLiked) {
    blog.likes -= 1;
    blog.likedBy.pull(userId);
  } else {
    blog.likes += 1;
    blog.likedBy.push(userId);
  }

  await blog.save();

  res.json({
    success: true,
    likes: blog.likes,
    liked: !alreadyLiked
  });
});


router.get("/:id", async (req, res) => {
  const blog = await Blog.findById(req.params.id)
    .populate("createdBy");

  if (!blog) return res.redirect("/");

  res.render("blogView", {
    blog,
    user: req.session.user
  });
});


module.exports = router;