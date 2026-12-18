import { validateQuestionAnswerKey } from "./admin.service";

describe("Admin Question Validation", () => {
  it("rejects MCQ with invalid correctIndex", () => {
    const err = validateQuestionAnswerKey(
      "mcq",
      { options: ["A", "B"] },
      { correctIndex: 5 }
    );
    expect(err).toContain("correctIndex");
  });

  it("accepts valid MCQ and fill_code payloads", () => {
    expect(
      validateQuestionAnswerKey("mcq", { options: ["A", "B"] }, { correctIndex: 1 })
    ).toBeNull();
    expect(
      validateQuestionAnswerKey(
        "fill_code",
        { codeTemplate: "___ x = 1;" },
        { blanks: [{ id: "b1", acceptedAnswers: ["const"] }] }
      )
    ).toBeNull();
  });
});
