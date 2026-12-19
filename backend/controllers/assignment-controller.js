const Assignment = require('../models/assignmentSchema');
const AssignmentSubmission = require('../models/assignmentSubmissionSchema');
const { GoogleGenAI } = require('@google/genai');

// Calculate text similarity using Jaccard & 3-gram overlap
function calculateSimilarity(text1, text2) {
    if (!text1 || !text2) return 0;
    const clean1 = text1.toLowerCase().trim();
    const clean2 = text2.toLowerCase().trim();
    if (clean1 === clean2) return 1.0;

    const words1 = new Set(clean1.split(/\W+/).filter(Boolean));
    const words2 = new Set(clean2.split(/\W+/).filter(Boolean));
    if (words1.size === 0 || words2.size === 0) return 0;

    const intersection = new Set([...words1].filter(x => words2.has(x)));
    const union = new Set([...words1, ...words2]);
    const jaccard = intersection.size / union.size;

    // 3-gram character shingles for phrase matching
    const getShingles = (str, n = 3) => {
        const shingles = new Set();
        for (let i = 0; i <= str.length - n; i++) {
            shingles.add(str.substring(i, i + n));
        }
        return shingles;
    };
    const s1 = getShingles(clean1, 4);
    const s2 = getShingles(clean2, 4);
    const shingleInter = new Set([...s1].filter(x => s2.has(x)));
    const shingleUnion = new Set([...s1, ...s2]);
    const shingleSim = shingleUnion.size > 0 ? (shingleInter.size / shingleUnion.size) : 0;

    return Math.max(jaccard, shingleSim);
}

// AI Analysis: Executive Summary + AI Likelihood + Originality Score + Verdict
async function runAiAnalysis(content, assignmentTitle = "Assignment", assignmentDescription = "") {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return fallbackAnalysis(content);
    }

    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are an expert academic evaluator, originality inspector, and AI-content detector.
Analyze this student submission for an assignment titled "${assignmentTitle}" with description "${assignmentDescription}".

Student Submission Content:
"""
${content}
"""

Evaluate the content thoroughly and output ONLY a valid JSON object matching this schema:
{
  "summary": "A clear, professional 2-3 sentence executive summary of the student's submission and key ideas.",
  "originalityScore": 85, // integer 0 to 100, representing authentic original human authorship (100 = highly original, 0 = entirely unoriginal/copied)
  "aiProbability": 15, // integer 0 to 100, estimated likelihood of being AI-generated (e.g., ChatGPT/LLM output)
  "verdict": "Original", // Allowed values: "Original", "Suspicious / Potential AI", "AI-Generated", "Copied / Generic Definition"
  "analysis": "2-3 sentences explaining your findings: assessment of vocabulary naturalness, syntactic structure, depth of personal understanding, or signs of textbook/cloud documentation copy-pasting."
}`;

    const candidateModels = [
        'gemini-flash-lite-latest',
        'gemini-3.5-flash-lite',
        'gemini-3.8-flash',
        'gemini-flash-latest'
    ];

    for (const model of candidateModels) {
        try {
            const response = await ai.models.generateContent({
                model,
                contents: prompt,
                config: {
                    responseMimeType: "application/json"
                }
            });

            if (response && response.text) {
                let rawText = response.text.trim();
                if (rawText.startsWith('```json')) {
                    rawText = rawText.replace(/^```json/, '').replace(/```$/, '').trim();
                } else if (rawText.startsWith('```')) {
                    rawText = rawText.replace(/^```/, '').replace(/```$/, '').trim();
                }
                const parsed = JSON.parse(rawText);
                return {
                    summary: parsed.summary || "Summary generated.",
                    originalityScore: typeof parsed.originalityScore === 'number' ? Math.min(100, Math.max(0, parsed.originalityScore)) : 80,
                    aiProbability: typeof parsed.aiProbability === 'number' ? Math.min(100, Math.max(0, parsed.aiProbability)) : 20,
                    verdict: parsed.verdict || "Original",
                    analysis: parsed.analysis || "Content analyzed successfully."
                };
            }
        } catch (err) {
            console.log(`Model ${model} failed in runAiAnalysis:`, err.message);
        }
    }

    return fallbackAnalysis(content);
}

// Fallback heuristic analysis if API is offline
function fallbackAnalysis(content) {
    const words = content.toLowerCase().match(/\b\w+\b/g) || [];
    const totalWords = words.length;
    const uniqueWords = new Set(words).size;
    const lexicalDiversity = totalWords > 0 ? (uniqueWords / totalWords) : 0;

    const sentences = content.split(/[.!?]+/).filter(Boolean);
    const summary = sentences.slice(0, 2).join('. ').trim() + (sentences.length > 0 ? '.' : 'Content submitted.');

    // Simple heuristic indicators
    const isVeryShort = totalWords < 25;
    const originalityScore = isVeryShort ? 50 : Math.min(95, Math.max(40, Math.round(lexicalDiversity * 120)));
    const aiProbability = 100 - originalityScore;
    const verdict = originalityScore >= 75 ? "Original" : (originalityScore >= 55 ? "Suspicious / Potential AI" : "Copied / Generic Definition");

    return {
        summary: summary || "Summary unavailable.",
        originalityScore,
        aiProbability,
        verdict,
        analysis: `Heuristic evaluation based on lexical diversity (${Math.round(lexicalDiversity * 100)}% unique vocabulary across ${totalWords} words).`
    };
}

const createAssignment = async (req, res) => {
    try {
        const assignment = new Assignment(req.body);
        const result = await assignment.save();
        res.send(result);
    } catch (err) {
        res.status(500).json(err);
    }
};

const getAssignmentsByClass = async (req, res) => {
    try {
        const assignments = await Assignment.find({ sclassName: req.params.id })
            .populate("subject", "subName")
            .populate("teacher", "name");
        res.send(assignments);
    } catch (err) {
        res.status(500).json(err);
    }
};

const getSubmissionsByAssignment = async (req, res) => {
    try {
        const submissions = await AssignmentSubmission.find({ assignment: req.params.id })
            .populate("student", "name rollNum")
            .populate("plagiarizedFrom", "name rollNum");

        // Auto-enrich any legacy submissions that have missing summaries or default "Summary unavailable."
        const assignmentDoc = await Assignment.findById(req.params.id);
        const enriched = await Promise.all(submissions.map(async (sub) => {
            if ((!sub.summary || sub.summary === "Summary unavailable." || sub.originalityScore === null || sub.originalityScore === undefined) && sub.content) {
                try {
                    const aiResult = await runAiAnalysis(
                        sub.content, 
                        assignmentDoc?.title || "Assignment", 
                        assignmentDoc?.description || ""
                    );
                    sub.summary = aiResult.summary;
                    sub.originalityScore = aiResult.originalityScore;
                    sub.aiProbability = aiResult.aiProbability;
                    sub.originalityStatus = (sub.plagiarizedFrom && sub.plagiarizedFrom.length > 0) ? "Peer Plagiarized" : aiResult.verdict;
                    sub.originalityDetails = aiResult.analysis;
                    await sub.save();
                } catch (e) {
                    console.log("Auto-enrich error for sub:", sub._id, e.message);
                }
            }
            return sub;
        }));

        res.send(enriched);
    } catch (err) {
        res.status(500).json(err);
    }
};

const submitAssignment = async (req, res) => {
    try {
        const { student, assignment, content } = req.body;

        const assignmentDoc = await Assignment.findById(assignment);

        // 1. Peer Plagiarism Check
        const previousSubmissions = await AssignmentSubmission.find({ assignment });
        let plagiarizedFrom = [];
        let maxPeerSim = 0;

        for (let sub of previousSubmissions) {
            if (sub.student.toString() !== student.toString() && sub.content) {
                const similarity = calculateSimilarity(content, sub.content);
                if (similarity > maxPeerSim) {
                    maxPeerSim = similarity;
                }
                // If similarity > 65%, flag as peer plagiarized
                if (similarity > 0.65) {
                    plagiarizedFrom.push(sub.student);
                    if (!sub.plagiarizedFrom.includes(student)) {
                        sub.plagiarizedFrom.push(student);
                        sub.originalityStatus = "Peer Plagiarized";
                        await sub.save();
                    }
                }
            }
        }

        // 2. AI Originality & Summary Analysis
        const aiResult = await runAiAnalysis(
            content, 
            assignmentDoc?.title || "Assignment", 
            assignmentDoc?.description || ""
        );

        let finalVerdict = aiResult.verdict;
        let finalOriginalityScore = aiResult.originalityScore;

        if (plagiarizedFrom.length > 0) {
            finalVerdict = "Peer Plagiarized";
            finalOriginalityScore = Math.min(finalOriginalityScore, Math.max(10, Math.round((1 - maxPeerSim) * 100)));
        }

        // 3. Save Submission
        const newSubmission = new AssignmentSubmission({
            student,
            assignment,
            content,
            summary: aiResult.summary,
            originalityScore: finalOriginalityScore,
            aiProbability: aiResult.aiProbability,
            originalityStatus: finalVerdict,
            originalityDetails: aiResult.analysis,
            peerSimilarity: Math.round(maxPeerSim * 100),
            plagiarizedFrom
        });

        const result = await newSubmission.save();
        res.send(result);
    } catch (err) {
        console.error("Assignment submission error:", err);
        res.status(500).json(err);
    }
};

// Explicit endpoint to trigger/re-run AI analysis on any submission
const analyzeAssignmentSubmission = async (req, res) => {
    try {
        const submission = await AssignmentSubmission.findById(req.params.id)
            .populate("student", "name rollNum")
            .populate("plagiarizedFrom", "name rollNum");

        if (!submission) {
            return res.status(404).json({ message: "Submission not found" });
        }

        const assignmentDoc = await Assignment.findById(submission.assignment);

        // Check peer similarity
        const otherSubmissions = await AssignmentSubmission.find({ 
            assignment: submission.assignment,
            _id: { $ne: submission._id }
        });
        let maxPeerSim = 0;
        let peerMatches = [];
        for (let other of otherSubmissions) {
            if (other.content) {
                const sim = calculateSimilarity(submission.content, other.content);
                if (sim > maxPeerSim) maxPeerSim = sim;
                if (sim > 0.65) peerMatches.push(other.student);
            }
        }

        const aiResult = await runAiAnalysis(
            submission.content, 
            assignmentDoc?.title || "Assignment", 
            assignmentDoc?.description || ""
        );

        let verdict = aiResult.verdict;
        let score = aiResult.originalityScore;
        if (peerMatches.length > 0) {
            verdict = "Peer Plagiarized";
            score = Math.min(score, Math.max(10, Math.round((1 - maxPeerSim) * 100)));
            submission.plagiarizedFrom = peerMatches;
        }

        submission.summary = aiResult.summary;
        submission.originalityScore = score;
        submission.aiProbability = aiResult.aiProbability;
        submission.originalityStatus = verdict;
        submission.originalityDetails = aiResult.analysis;
        submission.peerSimilarity = Math.round(maxPeerSim * 100);

        const updated = await submission.save();
        res.send(updated);
    } catch (err) {
        console.error("Analyze submission error:", err);
        res.status(500).json({ message: "Failed to analyze submission", error: err.message });
    }
};

const gradeAssignmentSubmission = async (req, res) => {
    try {
        const { submissionId, marks, feedback } = req.body;
        const updated = await AssignmentSubmission.findByIdAndUpdate(
            submissionId,
            { marks, feedback },
            { new: true }
        ).populate("student", "name rollNum")
         .populate("plagiarizedFrom", "name rollNum");

        if (!updated) {
            return res.status(404).json({ message: "Submission not found" });
        }
        res.send(updated);
    } catch (err) {
        res.status(500).json(err);
    }
};

const getStudentSubmissions = async (req, res) => {
    try {
        const submissions = await AssignmentSubmission.find({ student: req.params.id })
            .populate("assignment", "title description createdAt")
            .populate("plagiarizedFrom", "name rollNum");
        res.send(submissions);
    } catch (err) {
        res.status(500).json(err);
    }
};

const deleteAssignment = async (req, res) => {
    try {
        const assignmentId = req.params.id;
        await Assignment.findByIdAndDelete(assignmentId);
        await AssignmentSubmission.deleteMany({ assignment: assignmentId });
        res.send({ message: "Assignment and related submissions deleted successfully" });
    } catch (err) {
        res.status(500).json(err);
    }
};

module.exports = {
    createAssignment,
    getAssignmentsByClass,
    submitAssignment,
    getSubmissionsByAssignment,
    analyzeAssignmentSubmission,
    gradeAssignmentSubmission,
    getStudentSubmissions,
    deleteAssignment
};
