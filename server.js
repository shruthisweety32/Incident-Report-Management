
const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();

app.use(express.json());
app.use(express.static("public"));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log("Database Error:", err.message));

// Incident Schema
const incidentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  severity: {
    type: String,
    enum: ["Low", "Medium", "High", "Critical"],
    required: true
  },
  status: {
    type: String,
    default: "Pending"
  },
  date: {
    type: Date,
    default: Date.now
  }
});

const Incident = mongoose.model("Incident", incidentSchema);

// Home Route
app.get("/", (req, res) => {
  res.send("Incident Report Management System");
});

// Add Incident
app.post("/api/incidents", async (req, res) => {
  try {
    const incident = new Incident(req.body);
    await incident.save();

    res.status(201).json({
      message: "Incident Report Added Successfully",
      incident
    });
  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

// View All Incidents
app.get("/api/incidents", async (req, res) => {
  try {
    const incidents = await Incident.find();
    res.json(incidents);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// Update Incident Status
app.patch("/api/incidents/:id", async (req, res) => {
  try {
    const incident = await Incident.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );

    if (!incident) {
      return res.status(404).json({
        message: "Incident not found"
      });
    }

    res.json(incident);
  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
