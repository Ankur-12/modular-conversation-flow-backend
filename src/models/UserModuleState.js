const mongoose = require("mongoose");

const userModuleStateSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  moduleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Module",
    required: true
  },
  currentQuestionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Question",
    required: true
  },
  moduleContextStack: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Question"
  }]
}, { timestamps: true });

userModuleStateSchema.index({ userId: 1, moduleId: 1 }, { unique: true });

module.exports = mongoose.model("UserModuleState", userModuleStateSchema);