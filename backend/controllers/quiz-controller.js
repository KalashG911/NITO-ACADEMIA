const Quiz = require('../models/quizSchema');
const QuizResult = require('../models/quizResultSchema');
const { GoogleGenAI } = require('@google/genai');

const createQuiz = async (req, res) => {
    try {
        const quiz = new Quiz(req.body);
        const result = await quiz.save();
        res.send(result);
    } catch (err) {
        res.status(500).json(err);
    }
};

const getQuizzesByClass = async (req, res) => {
    try {
        const quizzes = await Quiz.find({ sclassName: req.params.id }).populate("subject", "subName");
        res.send(quizzes);
    } catch (err) {
        res.status(500).json(err);
    }
};

const getQuizDetails = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.id).populate("subject", "subName");
        res.send(quiz);
    } catch (err) {
        res.status(500).json(err);
    }
};

const submitQuiz = async (req, res) => {
    try {
        const { student, quiz, answers } = req.body;

        // Auto-evaluate the score (OMR Corrector logic)
        const quizData = await Quiz.findById(quiz);
        if (!quizData) {
            return res.send({ message: "Quiz not found" });
        }

        let score = 0;
        const processedAnswers = answers.map((ans) => {
            const question = quizData.questions.id(ans.questionId);
            const selectedOption = question.options.id(ans.selectedOptionId);

            const isCorrect = selectedOption ? selectedOption.isCorrect : false;
            if (isCorrect) score++;

            return {
                questionId: ans.questionId,
                selectedOptionId: ans.selectedOptionId,
                isCorrect: isCorrect
            };
        });

        const quizResult = new QuizResult({
            student,
            quiz,
            score,
            answers: processedAnswers
        });

        const result = await quizResult.save();
        res.send(result);

    } catch (err) {
        res.status(500).json(err);
    }
};

const generateQuestionsWithAI = async (req, res) => {
    try {
        const { topic, numQuestions, referenceNotes } = req.body;

        // Initialize Gemini API with user-provided key
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return res.status(400).json({ message: "Gemini API key is not configured in backend .env" });
        }
        const ai = new GoogleGenAI({ apiKey });

        let prompt = `Generate ${numQuestions || 5} multiple-choice questions about "${topic}".`;

        if (referenceNotes && referenceNotes.trim() !== '') {
            prompt += ` Base the questions specifically on the following reference material/notes:\n"""\n${referenceNotes}\n"""\n`;
        }

        prompt += `\nReturn ONLY a JSON array with this format: 
        [{"questionText": "Question 1?", "options": [{"optionText": "Option 1", "isCorrect": true}, {"optionText": "Option 2", "isCorrect": false}, {"optionText": "Option 3", "isCorrect": false}, {"optionText": "Option 4", "isCorrect": false}]}]`;

        let response = null;
        let lastError = null;
        const candidateModels = ['gemini-flash-lite-latest', 'gemini-3.5-flash', 'gemini-flash-latest', 'gemini-3.8-flash'];

        for (const modelName of candidateModels) {
            try {
                response = await ai.models.generateContent({
                    model: modelName,
                    contents: prompt,
                    config: {
                        responseMimeType: "application/json",
                    }
                });
                if (response && response.text) {
                    break;
                }
            } catch (modelErr) {
                console.log(`Model ${modelName} failed, trying next:`, modelErr.message);
                lastError = modelErr;
            }
        }

        if (!response || !response.text) {
            throw lastError || new Error("No response from Gemini AI models");
        }

        let rawText = response.text.trim();
        // Handle any markdown json wrap
        if (rawText.startsWith('```json')) {
            rawText = rawText.replace(/^```json/, '').replace(/```$/, '').trim();
        } else if (rawText.startsWith('```')) {
            rawText = rawText.replace(/^```/, '').replace(/```$/, '').trim();
        }

        const generatedData = JSON.parse(rawText);
        res.send(generatedData);

    } catch (err) {
        console.log("AI Quiz Generation Error:", err);
        res.status(500).json({ message: "Failed to generate questions", error: err.message });
    }
};

const getQuizResultsByQuiz = async (req, res) => {
    try {
        const results = await QuizResult.find({ quiz: req.params.id })
            .populate("student", "name rollNum")
            .sort({ createdAt: -1 });
        res.send(results);
    } catch (err) {
        res.status(500).json(err);
    }
};

const getStudentQuizResults = async (req, res) => {
    try {
        const results = await QuizResult.find({ student: req.params.id })
            .populate({
                path: "quiz",
                select: "title questions subject",
                populate: { path: "subject", select: "subName" }
            })
            .sort({ createdAt: -1 });
        res.send(results);
    } catch (err) {
        res.status(500).json(err);
    }
};

const deleteQuiz = async (req, res) => {
    try {
        const quizId = req.params.id;
        await Quiz.findByIdAndDelete(quizId);
        await QuizResult.deleteMany({ quiz: quizId });
        res.send({ message: "Quiz and related results deleted successfully" });
    } catch (err) {
        res.status(500).json(err);
    }
};

module.exports = {
    createQuiz,
    getQuizzesByClass,
    getQuizDetails,
    submitQuiz,
    generateQuestionsWithAI,
    getQuizResultsByQuiz,
    getStudentQuizResults,
    deleteQuiz
};

