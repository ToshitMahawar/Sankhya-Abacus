const express = require("express");
const Answer = require("../database/Answer");

const router = express.Router();

router.post("/", async (req, res, next) => {
  const { questionId, answer } = req.body;
  const submittedAnswer = Number(answer);

  if (
    typeof questionId !== "string" ||
    !questionId.trim() ||
    answer === undefined ||
    answer === "" ||
    !Number.isFinite(submittedAnswer)
  ) {
    return res.status(400).json({ error: "questionId and a numeric answer are required." });
  }

  try {
    const savedAnswer = await Answer.create({
      questionId: questionId.trim(),
      submittedAnswer,
      user: req.user?._id || null
    });

    return res.status(201).json({
      id: savedAnswer.id,
      questionId: savedAnswer.questionId,
      answer: savedAnswer.submittedAnswer,
      submittedAt: savedAnswer.createdAt
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
