require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

// MODELS
const User = require("./models/Users");
const Job = require("./models/Job");
const Application = require("./models/Application");

const app = express();
app.use(express.json());
app.use(cors({ origin: "*" }));

// ----------------------------------------------------
// MongoDB Connection
// ----------------------------------------------------
const MONGO_URL =
  "mongodb+srv://vadlanapunarendra9_db_user:EbaP6IEJ1GL3W2XN@cluster4.lrjugw9.mongodb.net/Rebootx";

mongoose
  .connect(MONGO_URL)
  .then(() => console.log("🔥 MongoDB Connected Successfully"))
  .catch((err) => console.log("❌ MongoDB Error:", err));

// ----------------------------------------------------
// REGISTER USER
// ----------------------------------------------------
app.post("/register", async (req, res) => {
  const { username, password, role } = req.body;

  if (!username || !password || !role)
    return res.status(400).json({ errMsg: "All fields required" });

  try {
    const existing = await User.findOne({ username });
    if (existing)
      return res.status(400).json({ errMsg: "User already exists" });

    const newUser = new User({
      username,
      password,
      role   // ← VERY important
    });

    await newUser.save();

    res.status(201).json({
      msg: "Registered Successfully!",
      role: newUser.role,
      userId: newUser._id,
    });

  } catch (err) {
    res.status(500).json({ errMsg: "Registration failed" });
  }
});

// ----------------------------------------------------
// LOGIN USER
// ----------------------------------------------------
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ username });
  if (!user || user.password !== password)
    return res.status(400).json({ errMsg: "Invalid Credentials" });

  res.json({
    msg: "Login Success",
    jwtToken: "dummyToken123",
    role: user.role,     // ← REQUIRED
    userId: user._id
  });
});


// ----------------------------------------------------
// JOBS CRUD
// ----------------------------------------------------

// GET ALL JOBS
app.get("/jobs", async (req, res) => {
  try {
    const jobs = await Job.find().sort({ postedAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ errMsg: "Error fetching jobs" });
  }
});

// GET JOB BY ID
app.get("/jobs/:id", async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ errMsg: "Job not found" });
    res.json(job);
  } catch (err) {
    res.status(500).json({ errMsg: "Error fetching job" });
  }
});

// CREATE JOB
app.post("/jobs", async (req, res) => {
  try {
    const { title, company, location, type, desc } = req.body;
    const newJob = new Job({ title, company, location, type, desc, postedAt: new Date() });
    await newJob.save();
    res.status(201).json({ msg: "Job created successfully", job: newJob });
  } catch (err) {
    res.status(500).json({ errMsg: "Error creating job" });
  }
});

// ----------------------------------------------------
// APPLY FOR JOB
// ----------------------------------------------------
app.post("/jobs/apply", async (req, res) => {
  try {
    const { jobId, name, email, resumeText } = req.body;
    if (!jobId || !name || !email)
      return res.status(400).json({ errMsg: "jobId, name and email are required" });

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ errMsg: "Job not found" });

    const application = new Application({
      jobId,
      jobTitle: job.title,
      name,
      email,
      resumeText,
      status: "Pending",
      createdAt: new Date(),
    });

    await application.save();
    res.status(201).json({ msg: "Application submitted successfully", application });
  } catch (err) {
    res.status(500).json({ errMsg: "Error submitting application" });
  }
});

// ----------------------------------------------------
// GET ALL APPLICATIONS (Client Dashboard)
// ----------------------------------------------------
app.get("/applications", async (req, res) => {
  try {
    const applications = await Application.find().sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ errMsg: "Error fetching applications" });
  }
});

// ----------------------------------------------------
// GET STUDENT APPLICATIONS (My Applications)
// ----------------------------------------------------
app.get("/my-applications", async (req, res) => {
  try {
    const applications = await Application.find().sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ errMsg: "Error fetching applications" });
  }
});

// GET USER PROFILE BY ID
app.get("/user/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ errMsg: "User not found" });

    res.json({
      username: user.username,
      email: user.email || "",
      role: user.role,
    });
  } catch (err) {
    res.status(500).json({ errMsg: "Error fetching user profile" });
  }
});

app.get("/my-profile", async (req, res) => {
  try {
    const { username } = req.query;

    if (!username) {
      return res.status(400).json({ errMsg: "Username is required" });
    }

    const user = await User.findOne({ username });

    if (!user) {
      return res.status(404).json({ errMsg: "User not found" });
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({ errMsg: "Server error" });
  }
});


// ----------------------------------------------------
// START SERVER
// ----------------------------------------------------
app.listen(5000, () => {
  console.log("🚀 Server running at http://localhost:5000");
});
