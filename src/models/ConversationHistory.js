const mongoose = require("mongoose");

const historySchema = new mongoose.Schema({
  userId: { type: String, required: true },
  moduleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Module",
    required: true
  },
  questionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Question",
    required: true
  },
  optionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Option",
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model("ConversationHistory", historySchema);