const mongoose = require("mongoose");

const optionSchema = new mongoose.Schema({
  questionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Question",
    required: true
  },
  text: { type: String, required: true },
  nextQuestionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Question",
    default: null
  },
  nextModuleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Module",
    default: null
  }
});

optionSchema.pre("save", function () {
  if (this.nextQuestionId && this.nextModuleId) {
    throw new Error("Option cannot have both nextQuestionId and nextModuleId");
  }
});

module.exports = mongoose.model("Option", optionSchema);