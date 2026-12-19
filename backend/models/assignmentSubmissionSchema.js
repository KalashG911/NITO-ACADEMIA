const mongoose = require("mongoose");

const assignmentSubmissionSchema = new mongoose.Schema({
    assignment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'assignment',
        required: true,
    },
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'student',
        required: true,
    },
    content: {
        type: String, // student uploads text content
        required: true,
    },
    summary: {
        type: String,
    },
    plagiarizedFrom: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'student'
    }],
    originalityScore: {
        type: Number,
        default: null
    },
    aiProbability: {
        type: Number,
        default: null
    },
    originalityStatus: {
        type: String,
        default: "Pending Analysis"
    },
    originalityDetails: {
        type: String,
        default: ""
    },
    peerSimilarity: {
        type: Number,
        default: 0
    },
    marks: {
        type: Number,
        default: null
    },
    feedback: {
        type: String,
        default: ""
    }
}, { timestamps: true });

module.exports = mongoose.model("assignmentSubmission", assignmentSubmissionSchema);
