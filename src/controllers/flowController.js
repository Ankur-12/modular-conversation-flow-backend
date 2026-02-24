const mongoose = require("mongoose");

const Module = require("../models/Module");
const Question = require("../models/Question");
const Option = require("../models/Option");
const UserModuleState = require("../models/UserModuleState");
const ConversationHistory = require("../models/ConversationHistory");


exports.startFlow = async (req, res) => {
  try {
    const { userId, moduleId } = req.body;

    if (!userId || !moduleId) {
      return res.status(400).json({
        success: false,
        error: "userId and moduleId are required"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(moduleId)) {
      return res.status(400).json({
        success: false,
        error: "Invalid moduleId format"
      });
    }

    const module = await Module.findById(moduleId);
    if (!module) {
      return res.status(404).json({
        success: false,
        error: "Module not found"
      });
    }

    const firstQuestion = await Question.findOne({ moduleId });
    if (!firstQuestion) {
      return res.status(404).json({
        success: false,
        error: "No questions found for this module"
      });
    }

    const state = await UserModuleState.findOneAndUpdate(
      { userId, moduleId },
      {
        currentQuestionId: firstQuestion._id,
        moduleContextStack: []
      },
      { upsert: true, new: true }
    );

    const options = await Option.find({ questionId: firstQuestion._id });

    return res.json({
      success: true,
      data: {
        question: firstQuestion,
        options
      }
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message
    });
  }
};



exports.answerQuestion = async (req, res) => {
  try {
    const { userId, moduleId, optionId } = req.body;

    if (!userId || !moduleId || !optionId) {
      return res.status(400).json({
        success: false,
        error: "userId, moduleId and optionId are required"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(moduleId)) {
      return res.status(400).json({
        success: false,
        error: "Invalid moduleId format"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(optionId)) {
      return res.status(400).json({
        success: false,
        error: "Invalid optionId format"
      });
    }

    const state = await UserModuleState.findOne({ userId, moduleId });
    if (!state) {
      return res.status(400).json({
        success: false,
        error: "Module not started for this user"
      });
    }

    const currentQuestion = await Question.findById(state.currentQuestionId);

    if (!currentQuestion) {
      return res.status(500).json({
        success: false,
        error: "Broken state: current question missing"
      });
    }

    if (currentQuestion.moduleId.toString() !== moduleId) {
      return res.status(400).json({
        success: false,
        error: "Module mismatch detected"
      });
    }

    const option = await Option.findById(optionId);

    if (!option || option.questionId.toString() !== currentQuestion._id.toString()) {
      return res.status(400).json({
        success: false,
        error: "Invalid option for current question"
      });
    }

    await ConversationHistory.create({
      userId,
      moduleId,
      questionId: currentQuestion._id,
      optionId: option._id
    });

    if (option.nextModuleId) {
      const nextModuleFirstQuestion = await Question.findOne({
        moduleId: option.nextModuleId
      });

      if (!nextModuleFirstQuestion) {
        return res.status(500).json({
          success: false,
          error: "Broken module reference"
        });
      }

      const newState = await UserModuleState.findOneAndUpdate(
        { userId, moduleId: option.nextModuleId },
        {
          currentQuestionId: nextModuleFirstQuestion._id,
          moduleContextStack: []
        },
        { upsert: true, new: true }
      );

      const options = await Option.find({
        questionId: nextModuleFirstQuestion._id
      });

      return res.json({
        success: true,
        data: {
          question: nextModuleFirstQuestion,
          options
        }
      });
    }

    if (!option.nextQuestionId) {
      return res.json({
        success: true,
        message: "Flow complete"
      });
    }

    const nextQuestion = await Question.findById(option.nextQuestionId);
    if (!nextQuestion) {
      return res.status(500).json({
        success: false,
        error: "Broken question reference"
      });
    }

    if (nextQuestion.isCheckpoint) {
      state.moduleContextStack = [];
    } else {
      state.moduleContextStack.push(currentQuestion._id);
    }

    state.currentQuestionId = nextQuestion._id;
    await state.save();

    const options = await Option.find({ questionId: nextQuestion._id });

    return res.json({
      success: true,
      data: {
        question: nextQuestion,
        options
      }
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message
    });
  }
};



exports.resumeFlow = async (req, res) => {
  try {
    const { userId, moduleId } = req.query;

    if (!userId || !moduleId) {
      return res.status(400).json({
        success: false,
        error: "userId and moduleId are required"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(moduleId)) {
      return res.status(400).json({
        success: false,
        error: "Invalid moduleId format"
      });
    }

    const state = await UserModuleState.findOne({ userId, moduleId });
    if (!state) {
      return res.status(404).json({
        success: false,
        error: "No active state for this module"
      });
    }

    const question = await Question.findById(state.currentQuestionId);
    const options = await Option.find({ questionId: question._id });

    return res.json({
      success: true,
      data: {
        question,
        options
      }
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message
    });
  }
};


exports.goBack = async (req, res) => {
  try {
    const { userId, moduleId } = req.body;

    if (!userId || !moduleId) {
      return res.status(400).json({
        success: false,
        error: "userId and moduleId are required"
      });
    }

    const state = await UserModuleState.findOne({ userId, moduleId });

    if (!state || state.moduleContextStack.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Cannot go back further in this module"
      });
    }

    const previousQuestionId = state.moduleContextStack.pop();
    state.currentQuestionId = previousQuestionId;
    await state.save();

    const question = await Question.findById(previousQuestionId);
    const options = await Option.find({ questionId: previousQuestionId });

    return res.json({
      success: true,
      data: {
        question,
        options
      }
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message
    });
  }
};