const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema({
  jobId: { type: String, required: true },
  jobTitle: { type: String, required: true },
  name: String,
  email: String,
  resumeText: String,
  status: { type: String, default: "Pending" },
  createdAt: { type: Date, default: Date.now },
});

module.exports =
  mongoose.models.Application || mongoose.model("Application", applicationSchema);
