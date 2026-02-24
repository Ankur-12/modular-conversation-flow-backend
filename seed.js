require("dotenv").config();
const mongoose = require("mongoose");

const Module = require("./src/models/Module");
const Question = require("./src/models/Question");
const Option = require("./src/models/Option");

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("Connected for seeding");

    await Module.deleteMany({});
    await Question.deleteMany({});
    await Option.deleteMany({});

   
    const moduleA = await Module.create({ name: "Onboarding" });
    const moduleB = await Module.create({ name: "Support" });

    const q1 = await Question.create({
      moduleId: moduleA._id,
      text: "Welcome! Choose an option:",
      isCheckpoint: false
    });

    const q2 = await Question.create({
      moduleId: moduleA._id,
      text: "Tell us more about yourself",
      isCheckpoint: true
    });

    const q3 = await Question.create({
      moduleId: moduleB._id,
      text: "Support - What do you need?",
      isCheckpoint: false
    });

    const q4 = await Question.create({
      moduleId: moduleB._id,
      text: "Support checkpoint reached",
      isCheckpoint: true
    });

    // Create Options
    await Option.create({
      questionId: q1._id,
      text: "Continue onboarding",
      nextQuestionId: q2._id
    });

    await Option.create({
      questionId: q1._id,
      text: "Go to support",
      nextModuleId: moduleB._id
    });

    await Option.create({
      questionId: q2._id,
      text: "Finish onboarding",
      nextModuleId: moduleB._id
    });

    await Option.create({
      questionId: q3._id,
      text: "Continue support",
      nextQuestionId: q4._id
    });

    await Option.create({
      questionId: q4._id,
      text: "End flow"
    });

    console.log("Seeding complete");
    process.exit();

  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });