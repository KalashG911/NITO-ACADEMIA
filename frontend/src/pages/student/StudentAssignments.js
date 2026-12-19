import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
    Box, Paper, Typography, Button, TextField, CircularProgress, 
    List, ListItem, ListItemText, Chip, Dialog, DialogTitle, DialogContent, DialogActions,
    IconButton
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CloseIcon from '@mui/icons-material/Close';
import axios from 'axios';
import Popup from '../../components/Popup';

const StudentAssignments = () => {
    const { currentUser } = useSelector((state) => state.user);
    const studentID = currentUser?._id;
    const classID = currentUser?.sclassName?._id || currentUser?.sclassName;

    const [assignments, setAssignments] = useState([]);
    const [mySubmissions, setMySubmissions] = useState([]);
    const [loading, setLoading] = useState(false);
    
    const [selectedAssignment, setSelectedAssignment] = useState(null);
    const [viewingSubmission, setViewingSubmission] = useState(null);
    const [content, setContent] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [copied, setCopied] = useState(false);
    
    const [showPopup, setShowPopup] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        if (classID) {
            fetchAssignments();
        }
        if (studentID) {
            fetchMySubmissions();
        }
    }, [classID, studentID]);

    const fetchMySubmissions = async () => {
        try {
            const res = await axios.get(`${process.env.REACT_APP_BASE_URL}/StudentSubmissions/${studentID}`);
            if (Array.isArray(res.data)) {
                setMySubmissions(res.data);
            }
        } catch (error) {
            console.error("Error fetching my submissions:", error);
        }
    };

    const fetchAssignments = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${process.env.REACT_APP_BASE_URL}/AssignmentsClass/${classID}`);
            setAssignments(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitAssignment = async () => {
        if (!content.trim()) {
            setMessage("Please enter your assignment content.");
            setShowPopup(true);
            return;
        }

        setSubmitting(true);
        try {
            await axios.post(`${process.env.REACT_APP_BASE_URL}/AssignmentSubmit`, {
                student: studentID,
                assignment: selectedAssignment._id,
                content: content.trim()
            });
            setMessage("Assignment submitted successfully!");
            setShowPopup(true);
            setSelectedAssignment(null);
            setContent('');
            fetchMySubmissions();
        } catch (error) {
            setMessage("Failed to submit assignment.");
            setShowPopup(true);
        } finally {
            setSubmitting(false);
        }
    };

    const handleCopy = (text) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (selectedAssignment) {
        return (
            <Box sx={{ p: { xs: 2, md: 3 } }}>
                <Box sx={{
                    mb: 3,
                    p: 3,
                    borderRadius: '16px',
                    backgroundColor: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.25)'
                }}>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: '#fff' }}>
                        Submit Assignment: {selectedAssignment.title}
                    </Typography>
                    <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.7)', mt: 1 }}>
                        Prompt: {selectedAssignment.description}
                    </Typography>
                </Box>

                <Paper sx={{ 
                    p: 4, 
                    backgroundColor: 'background.paper',
                    backdropFilter: 'blur(12px)', 
                    borderRadius: '16px',
                    border: '1px solid rgba(255, 255, 255, 0.08)' 
                }}>
                    <Typography variant="h6" sx={{ color: '#fff', fontWeight: 700, mb: 1 }}>
                        Your Written Work
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.6)', mb: 2 }}>
                        Provide your written response thoroughly. Once submitted, your teacher will review, evaluate, and assign a grade.
                    </Typography>
                    
                    <TextField
                        label="Your Answer / Content"
                        multiline
                        rows={10}
                        fullWidth
                        variant="outlined"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Type or paste your complete assignment response here..."
                        sx={{ 
                            mb: 3,
                            '& .MuiOutlinedInput-root': {
                                borderRadius: '12px',
                                backgroundColor: 'rgba(255, 255, 255, 0.02)'
                            }
                        }}
                    />

                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                        <Button 
                            variant="contained" 
                            onClick={handleSubmitAssignment}
                            disabled={submitting}
                            sx={{
                                fontWeight: 700,
                                borderRadius: '10px',
                                px: 4,
                                py: 1.2,
                                textTransform: 'none'
                            }}
                        >
                            {submitting ? (
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <CircularProgress size={20} color="inherit" />
                                    <span>Submitting Assignment...</span>
                                </Box>
                            ) : "Submit Assignment"}
                        </Button>
                        <Button 
                            variant="outlined" 
                            onClick={() => setSelectedAssignment(null)}
                            disabled={submitting}
                            sx={{ borderRadius: '10px', color: 'rgba(255,255,255,0.7)', textTransform: 'none' }}
                        >
                            Cancel
                        </Button>
                    </Box>
                </Paper>
                <Popup message={message} setShowPopup={setShowPopup} showPopup={showPopup} />
            </Box>
        );
    }

    return (
        <Box sx={{ p: { xs: 2, md: 3 } }}>
            {/* Header banner */}
            <Box sx={{
                mb: 4,
                p: 3,
                borderRadius: '16px',
                backgroundColor: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.25)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 2
            }}>
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: '#fff' }}>
                        Class Assignments
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', mt: 0.5 }}>
                        View assignment briefs, submit your work, and review official teacher grades and feedback.
                    </Typography>
                </Box>
                <Chip 
                    label={`${assignments.length} Total Assignments`} 
                    sx={{ background: 'rgba(255, 255, 255, 0.1)', color: '#fff', fontWeight: 600 }} 
                />
            </Box>

            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
                    <CircularProgress />
                </Box>
            ) : assignments.length === 0 ? (
                <Paper sx={{ p: 5, textAlign: 'center', backgroundColor: 'background.paper', borderRadius: '16px' }}>
                    <Typography variant="h6" color="text.secondary">No assignments posted for your class yet.</Typography>
                </Paper>
            ) : (
                <List sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {assignments.map((assignment) => {
                        const mySub = mySubmissions.find(s => (s.assignment?._id === assignment._id || s.assignment === assignment._id));
                        return (
                            <Paper 
                                key={assignment._id} 
                                sx={{ 
                                    p: 2.5,
                                    backgroundColor: 'background.paper',
                                    backdropFilter: 'blur(12px)', 
                                    borderRadius: '14px',
                                    border: '1px solid rgba(255, 255, 255, 0.08)',
                                    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.2)'
                                }}
                            >
                                <ListItem sx={{ 
                                    display: 'flex', 
                                    justifyContent: 'space-between', 
                                    alignItems: 'center',
                                    flexWrap: 'wrap',
                                    gap: 2,
                                    p: 0 
                                }}>
                                    <ListItemText 
                                        primary={
                                            <Typography variant="h6" sx={{ fontWeight: 700, color: '#fff' }}>
                                                {assignment.title}
                                            </Typography>
                                        } 
                                        secondary={
                                            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', mt: 0.5 }}>
                                                {assignment.description}
                                            </Typography>
                                        } 
                                    />
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                                        {mySub ? (
                                            <>
                                                <Chip 
                                                    icon={<CheckCircleOutlineIcon sx={{ fontSize: 16 }} />}
                                                    label="Submitted" 
                                                    color="success" 
                                                    size="small" 
                                                    sx={{ fontWeight: 600 }} 
                                                />
                                                {mySub.marks !== null && mySub.marks !== undefined ? (
                                                    <Chip 
                                                        label={`Grade: ${mySub.marks}/100`} 
                                                        color="primary" 
                                                        size="small" 
                                                        sx={{ fontWeight: 700 }}
                                                    />
                                                ) : (
                                                    <Chip 
                                                        icon={<HourglassEmptyIcon sx={{ fontSize: 14 }} />}
                                                        label="Awaiting Teacher Grade" 
                                                        size="small" 
                                                        variant="outlined" 
                                                        sx={{ color: 'rgba(255,255,255,0.7)', borderColor: 'rgba(255,255,255,0.2)' }} 
                                                    />
                                                )}
                                                <Button 
                                                    variant="contained" 
                                                    size="small"
                                                    onClick={() => setViewingSubmission({ assignment, submission: mySub })}
                                                    sx={{
                                                        borderRadius: '8px',
                                                        textTransform: 'none',
                                                        fontWeight: 600
                                                    }}
                                                >
                                                    View My Submission
                                                </Button>
                                            </>
                                        ) : (
                                            <>
                                                <Chip label="Not Submitted" size="small" color="warning" sx={{ fontWeight: 600 }} />
                                                <Button 
                                                    variant="contained" 
                                                    size="small"
                                                    onClick={() => setSelectedAssignment(assignment)}
                                                    sx={{
                                                        fontWeight: 700,
                                                        borderRadius: '8px',
                                                        textTransform: 'none',
                                                        px: 2.5
                                                    }}
                                                >
                                                    Submit Answer
                                                </Button>
                                            </>
                                        )}
                                    </Box>
                                </ListItem>
                            </Paper>
                        );
                    })}
                </List>
            )}

            {/* View My Submission Dialog */}
            <Dialog 
                open={Boolean(viewingSubmission)} 
                onClose={() => setViewingSubmission(null)}
                maxWidth="md"
                fullWidth
                PaperProps={{
                    sx: { 
                        backgroundColor: 'background.paper',
                        color: '#fff', 
                        borderRadius: '20px',
                        border: '1px solid rgba(255, 255, 255, 0.12)',
                        boxShadow: '0 16px 48px rgba(0, 0, 0, 0.5)'
                    }
                }}
            >
                <DialogTitle sx={{ 
                    borderBottom: '1px solid rgba(255,255,255,0.08)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    pb: 2
                }}>
                    <Box>
                        <Typography variant="h5" sx={{ fontWeight: 800, color: '#fff' }}>
                            My Submission: {viewingSubmission?.assignment?.title}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', mt: 0.3 }}>
                            Submitted on {viewingSubmission?.submission?.createdAt ? new Date(viewingSubmission.submission.createdAt).toLocaleString() : 'N/A'}
                        </Typography>
                    </Box>
                    <IconButton onClick={() => setViewingSubmission(null)} sx={{ color: 'rgba(255,255,255,0.6)' }}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>

                <DialogContent sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                    {/* Assignment Prompt */}
                    <Box sx={{ p: 2, backgroundColor: 'rgba(255, 255, 255, 0.03)', borderRadius: '12px' }}>
                        <Typography variant="subtitle2" sx={{ color: 'primary.light', fontWeight: 700 }}>Assignment Guidelines:</Typography>
                        <Typography variant="body2" sx={{ mt: 0.5, color: 'rgba(255,255,255,0.8)' }}>
                            {viewingSubmission?.assignment?.description}
                        </Typography>
                    </Box>

                    {/* Teacher Evaluation & Grade */}
                    <Box sx={{ 
                        p: 2.5, 
                        backgroundColor: viewingSubmission?.submission?.marks !== null && viewingSubmission?.submission?.marks !== undefined
                            ? 'rgba(0, 230, 118, 0.08)' 
                            : 'rgba(0, 102, 255, 0.12)', 
                        borderRadius: '12px', 
                        border: viewingSubmission?.submission?.marks !== null && viewingSubmission?.submission?.marks !== undefined
                            ? '1px solid rgba(0, 230, 118, 0.3)' 
                            : '1px solid rgba(0, 102, 255, 0.25)' 
                    }}>
                        <Typography variant="subtitle2" sx={{ color: '#fff', fontWeight: 700 }}>Teacher Grade & Feedback</Typography>
                        {viewingSubmission?.submission?.marks !== null && viewingSubmission?.submission?.marks !== undefined ? (
                            <>
                                <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Typography variant="h5" sx={{ color: '#00e676', fontWeight: 800 }}>
                                        {viewingSubmission.submission.marks} / 100
                                    </Typography>
                                </Box>
                                {viewingSubmission?.submission?.feedback && (
                                    <Typography variant="body2" sx={{ mt: 1.5, fontStyle: 'italic', color: '#e0e0f0' }}>
                                        <strong>Teacher Remarks:</strong> "{viewingSubmission.submission.feedback}"
                                    </Typography>
                                )}
                            </>
                        ) : (
                            <Typography variant="body2" sx={{ mt: 1, color: 'rgba(255,255,255,0.65)' }}>
                                Your submission is currently awaiting evaluation. Your teacher will inspect and assign marks and remarks here.
                            </Typography>
                        )}
                    </Box>

                    {/* Submitted Content */}
                    <Box sx={{ p: 2, backgroundColor: 'rgba(255, 255, 255, 0.03)', borderRadius: '12px' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                            <Typography variant="subtitle2" sx={{ color: 'rgba(255,255,255,0.7)', fontWeight: 700 }}>
                                Your Submitted Response:
                            </Typography>
                            <Button 
                                size="small" 
                                startIcon={<ContentCopyIcon sx={{ fontSize: 14 }} />}
                                onClick={() => handleCopy(viewingSubmission?.submission?.content || '')}
                                sx={{ textTransform: 'none', color: 'primary.light', fontSize: '0.75rem' }}
                            >
                                {copied ? "Copied!" : "Copy"}
                            </Button>
                        </Box>
                        <Box sx={{
                            maxHeight: 260,
                            overflowY: 'auto',
                            p: 2,
                            borderRadius: '8px',
                            backgroundColor: 'background.default',
                            fontSize: '0.9rem',
                            color: '#e5e5f5',
                            whiteSpace: 'pre-wrap',
                            lineHeight: 1.6
                        }}>
                            {viewingSubmission?.submission?.content}
                        </Box>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 2, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                    <Button onClick={() => setViewingSubmission(null)} variant="contained" sx={{ borderRadius: '8px', textTransform: 'none' }}>
                        Close
                    </Button>
                </DialogActions>
            </Dialog>

            <Popup message={message} setShowPopup={setShowPopup} showPopup={showPopup} />
        </Box>
    );
};

export default StudentAssignments;
