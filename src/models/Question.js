const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema({
  moduleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Module",
    required: true
  },
  text: { type: String, required: true },
  isCheckpoint: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model("Question", questionSchema);