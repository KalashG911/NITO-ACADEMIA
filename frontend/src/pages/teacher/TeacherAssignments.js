import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
    Box, Paper, Typography, Button, TextField, CircularProgress, 
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Collapse,
    Dialog, DialogTitle, DialogContent, DialogActions, Chip, IconButton,
    Tooltip, LinearProgress, Grid, Divider
} from '@mui/material';
import { KeyboardArrowDown, KeyboardArrowUp } from '@mui/icons-material';
import DeleteIcon from '@mui/icons-material/Delete';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import RefreshIcon from '@mui/icons-material/Refresh';
import CloseIcon from '@mui/icons-material/Close';
import axios from 'axios';
import Popup from '../../components/Popup';

const TeacherAssignments = () => {
    const { currentUser } = useSelector((state) => state.user);

    const classID = currentUser?.teachSclass?._id || currentUser?.teachSclass;
    const subjectID = currentUser?.teachSubject?._id || currentUser?.teachSubject;
    const teacherID = currentUser?._id;

    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(false);
    
    // New Assignment state
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [creating, setCreating] = useState(false);
    
    // Submissions state
    const [submissions, setSubmissions] = useState({});
    const [openStates, setOpenStates] = useState({});

    // Inspection Modal state
    const [inspectingSub, setInspectingSub] = useState(null);
    const [inspectingAssignment, setInspectingAssignment] = useState(null);
    const [analyzingSubId, setAnalyzingSubId] = useState(null);

    // Grading state in Modal
    const [gradeMarks, setGradeMarks] = useState('');
    const [gradeFeedback, setGradeFeedback] = useState('');
    const [savingGrade, setSavingGrade] = useState(false);

    // Copy notification
    const [copied, setCopied] = useState(false);

    const [showPopup, setShowPopup] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        if (classID) {
            fetchAssignments();
        }
    }, [classID]);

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

    const handleCreateAssignment = async () => {
        if (!title.trim() || !description.trim()) {
            setMessage("Title and description are required");
            setShowPopup(true);
            return;
        }

        setCreating(true);
        try {
            await axios.post(`${process.env.REACT_APP_BASE_URL}/AssignmentCreate`, {
                title,
                description,
                subject: subjectID,
                sclassName: classID,
                teacher: teacherID
            });
            setMessage("Done Successfully");
            setShowPopup(true);
            setTitle('');
            setDescription('');
            fetchAssignments();
        } catch (error) {
            setMessage("Failed to create assignment");
            setShowPopup(true);
            console.error(error);
        } finally {
            setCreating(false);
        }
    };

    const fetchSubmissions = async (assignmentId) => {
        try {
            const res = await axios.get(`${process.env.REACT_APP_BASE_URL}/AssignmentSubmissions/${assignmentId}`);
            setSubmissions(prev => ({ ...prev, [assignmentId]: res.data }));
        } catch (error) {
            console.error(error);
        }
    };

    const handleOpen = (assignmentId) => {
        setOpenStates((prevState) => ({
            ...prevState,
            [assignmentId]: !prevState[assignmentId],
        }));
        if (!openStates[assignmentId]) {
            fetchSubmissions(assignmentId);
        }
    };

    const handleOpenInspect = (assignment, sub) => {
        setInspectingAssignment(assignment);
        setInspectingSub(sub);
        setGradeMarks(sub.marks !== null && sub.marks !== undefined ? sub.marks : '');
        setGradeFeedback(sub.feedback || '');
    };

    const handleAnalyzeAi = async (submissionId, assignmentId) => {
        setAnalyzingSubId(submissionId);
        try {
            const res = await axios.post(`${process.env.REACT_APP_BASE_URL}/AssignmentAnalyze/${submissionId}`);
            const updated = res.data;
            
            // Update in submissions list
            if (assignmentId) {
                setSubmissions(prev => ({
                    ...prev,
                    [assignmentId]: (prev[assignmentId] || []).map(s => s._id === submissionId ? updated : s)
                }));
            }
            // Update in inspecting modal if open
            if (inspectingSub && inspectingSub._id === submissionId) {
                setInspectingSub(updated);
            }
            setMessage("Done Successfully");
            setShowPopup(true);
        } catch (error) {
            console.error("AI Analysis error:", error);
            setMessage("AI analysis failed. Please try again.");
            setShowPopup(true);
        } finally {
            setAnalyzingSubId(null);
        }
    };

    const handleSaveGrade = async () => {
        if (!inspectingSub) return;
        setSavingGrade(true);
        try {
            const res = await axios.put(`${process.env.REACT_APP_BASE_URL}/AssignmentGrade`, {
                submissionId: inspectingSub._id,
                marks: gradeMarks === '' ? null : Number(gradeMarks),
                feedback: gradeFeedback
            });
            const updated = res.data;

            // Update local submissions
            if (inspectingAssignment) {
                setSubmissions(prev => ({
                    ...prev,
                    [inspectingAssignment._id]: (prev[inspectingAssignment._id] || []).map(s => s._id === inspectingSub._id ? updated : s)
                }));
            }
            setInspectingSub(updated);
            setMessage("Done Successfully");
            setShowPopup(true);
        } catch (error) {
            setMessage("Failed to save grade");
            setShowPopup(true);
            console.error(error);
        } finally {
            setSavingGrade(false);
        }
    };

    const handleDeleteAssignment = async (assignmentId) => {
        if (!window.confirm("Are you sure you want to delete this assignment and all submissions?")) return;
        try {
            await axios.delete(`${process.env.REACT_APP_BASE_URL}/Assignment/${assignmentId}`);
            setMessage("Done Successfully");
            setShowPopup(true);
            fetchAssignments();
        } catch (error) {
            setMessage("Failed to delete assignment");
            setShowPopup(true);
            console.error(error);
        }
    };

    const handleCopyContent = (text) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    // Helper to format originality badge
    const renderOriginalityChip = (sub) => {
        const score = sub.originalityScore;
        const status = sub.originalityStatus || "Pending Analysis";

        let color = "default";
        let icon = <CheckCircleIcon sx={{ fontSize: 16 }} />;
        let label = `${score !== null && score !== undefined ? score + '% ' : ''}${status}`;

        if (status === "Original") {
            color = "success";
            icon = <CheckCircleIcon sx={{ fontSize: 16 }} />;
        } else if (status.includes("Suspicious")) {
            color = "warning";
            icon = <WarningAmberIcon sx={{ fontSize: 16 }} />;
        } else if (status.includes("AI-Generated") || status.includes("Peer Plagiarized")) {
            color = "error";
            icon = <ErrorOutlineIcon sx={{ fontSize: 16 }} />;
        } else if (status.includes("Copied")) {
            color = "secondary";
            icon = <WarningAmberIcon sx={{ fontSize: 16 }} />;
        }

        return (
            <Chip 
                icon={icon} 
                label={label} 
                color={color} 
                size="small" 
                variant={color === 'default' ? 'outlined' : 'filled'}
                sx={{ fontWeight: 600, fontSize: '0.75rem' }} 
            />
        );
    };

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
                    <Typography variant="h4" sx={{ fontWeight: 800, color: '#fff', letterSpacing: '-0.5px' }}>
                        Assignment Management
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', mt: 0.5 }}>
                        Create assignments, inspect student submissions, detect AI generation, and grade with AI assistance.
                    </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1.5 }}>
                    <Chip 
                        label={`${assignments.length} Total Assignments`} 
                        sx={{ background: 'rgba(255, 255, 255, 0.1)', color: '#fff', fontWeight: 600 }} 
                    />
                </Box>
            </Box>

            {/* Create New Assignment Form */}
            <Paper sx={{ 
                p: 3, 
                mb: 4, 
                backgroundColor: 'background.paper',
                backdropFilter: 'blur(12px)',
                borderRadius: '16px',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <AutoAwesomeIcon sx={{ color: 'primary.light' }} />
                    <Typography variant="h6" sx={{ color: '#fff', fontWeight: 700 }}>
                        Create New Assignment
                    </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                    <TextField 
                        label="Assignment Title" 
                        value={title} 
                        onChange={(e) => setTitle(e.target.value)} 
                        fullWidth 
                        placeholder="e.g. Research Paper: Retrieval-Augmented Generation"
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                borderRadius: '12px',
                                backgroundColor: 'rgba(255, 255, 255, 0.03)'
                            }
                        }}
                    />
                    <TextField 
                        label="Assignment Prompt & Guidelines" 
                        value={description} 
                        onChange={(e) => setDescription(e.target.value)} 
                        fullWidth 
                        multiline
                        rows={3}
                        placeholder="Explain instructions, required length, criteria, and grading expectations..."
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                borderRadius: '12px',
                                backgroundColor: 'rgba(255, 255, 255, 0.03)'
                            }
                        }}
                    />
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button 
                            variant="contained" 
                            onClick={handleCreateAssignment}
                            disabled={creating}
                            sx={{
                                borderRadius: '10px',
                                px: 4,
                                py: 1.2,
                                fontWeight: 700,
                                textTransform: 'none',
                                boxShadow: '0 4px 15px rgba(0, 102, 255, 0.35)'
                            }}
                        >
                            {creating ? <CircularProgress size={24} color="inherit" /> : "Post Assignment"}
                        </Button>
                    </Box>
                </Box>
            </Paper>

            {/* Existing Assignments Header */}
            <Typography variant="h5" sx={{ mb: 2, fontWeight: 700, color: '#fff' }}>
                Existing Assignments & Submissions
            </Typography>

            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
                    <CircularProgress />
                </Box>
            ) : assignments.length === 0 ? (
                <Paper sx={{ p: 5, textAlign: 'center', backgroundColor: 'background.paper', borderRadius: '16px' }}>
                    <Typography variant="h6" color="text.secondary">No assignments posted yet.</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        Use the form above to post your first assignment to the class.
                    </Typography>
                </Paper>
            ) : (
                <TableContainer component={Paper} sx={{ 
                    backgroundColor: 'background.paper',
                    backdropFilter: 'blur(12px)',
                    borderRadius: '16px',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    boxShadow: '0 4px 24px rgba(0, 0, 0, 0.25)',
                    overflow: 'hidden'
                }}>
                    <Table>
                        <TableHead sx={{ backgroundColor: 'rgba(255, 255, 255, 0.04)' }}>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 700, color: '#a0a0b0' }}>Title</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: '#a0a0b0' }}>Description</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: '#a0a0b0' }}>Created Date</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: '#a0a0b0', textAlign: 'right' }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {assignments.map((assignment) => {
                                const subsCount = submissions[assignment._id]?.length;
                                return (
                                    <React.Fragment key={assignment._id}>
                                        <TableRow sx={{ '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.02)' } }}>
                                            <TableCell sx={{ fontWeight: 700, color: '#fff', fontSize: '1rem' }}>
                                                {assignment.title}
                                            </TableCell>
                                            <TableCell sx={{ color: 'rgba(255, 255, 255, 0.75)', maxWidth: 400 }}>
                                                {assignment.description}
                                            </TableCell>
                                            <TableCell sx={{ color: '#a0a0b0' }}>
                                                {new Date(assignment.createdAt).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell sx={{ textAlign: 'right' }}>
                                                <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', alignItems: 'center' }}>
                                                    <Button 
                                                        variant="contained" 
                                                        size="small" 
                                                        onClick={() => handleOpen(assignment._id)}
                                                        sx={{
                                                            background: openStates[assignment._id] 
                                                                ? '#0047B3'
                                                                : '#0066FF',
                                                            color: '#FFFFFF',
                                                            fontWeight: 700,
                                                            borderRadius: '8px',
                                                            textTransform: 'none',
                                                            px: 2
                                                        }}
                                                    >
                                                        {openStates[assignment._id] ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
                                                        &nbsp;Submissions {subsCount !== undefined ? `(${subsCount})` : ''}
                                                    </Button>
                                                    <IconButton 
                                                        color="error" 
                                                        size="small" 
                                                        onClick={() => handleDeleteAssignment(assignment._id)}
                                                        sx={{ backgroundColor: 'rgba(255, 82, 82, 0.1)', borderRadius: '8px' }}
                                                    >
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                </Box>
                                            </TableCell>
                                        </TableRow>

                                        {/* Submissions Drawer */}
                                        <TableRow>
                                            <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={4}>
                                                <Collapse in={openStates[assignment._id]} timeout="auto" unmountOnExit>
                                                    <Box sx={{ p: 2.5, my: 1, backgroundColor: 'rgba(255, 255, 255, 0.03)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                                            <Typography variant="h6" sx={{ color: 'primary.light', fontWeight: 700 }}>
                                                                Student Submissions & AI Authenticity Reports
                                                            </Typography>
                                                            <Button 
                                                                size="small" 
                                                                startIcon={<RefreshIcon />}
                                                                onClick={() => fetchSubmissions(assignment._id)}
                                                                sx={{ color: 'rgba(255,255,255,0.7)', textTransform: 'none' }}
                                                            >
                                                                Refresh
                                                            </Button>
                                                        </Box>

                                                        <Table size="small">
                                                            <TableHead sx={{ backgroundColor: 'rgba(255, 255, 255, 0.03)' }}>
                                                                <TableRow>
                                                                    <TableCell sx={{ color: '#a0a0b0', fontWeight: 600 }}>Student</TableCell>
                                                                    <TableCell sx={{ color: '#a0a0b0', fontWeight: 600 }}>AI Executive Summary</TableCell>
                                                                    <TableCell sx={{ color: '#a0a0b0', fontWeight: 600 }}>Originality & Plagiarism</TableCell>
                                                                    <TableCell sx={{ color: '#a0a0b0', fontWeight: 600 }}>Grade</TableCell>
                                                                    <TableCell sx={{ color: '#a0a0b0', fontWeight: 600, textAlign: 'center' }}>Actions</TableCell>
                                                                </TableRow>
                                                            </TableHead>
                                                            <TableBody>
                                                                {submissions[assignment._id]?.map((sub) => (
                                                                    <TableRow key={sub._id} sx={{ '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.02)' } }}>
                                                                        <TableCell sx={{ fontWeight: 600, color: '#fff' }}>
                                                                            {sub.student?.name}
                                                                            <Typography variant="caption" display="block" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                                                                                Roll: {sub.student?.rollNum || 'N/A'}
                                                                            </Typography>
                                                                        </TableCell>
                                                                        <TableCell sx={{ maxWidth: 320 }}>
                                                                            <Typography variant="body2" sx={{ 
                                                                                color: sub.summary === 'Summary unavailable.' ? 'rgba(255,255,255,0.4)' : '#e0e0f0',
                                                                                fontStyle: sub.summary === 'Summary unavailable.' ? 'italic' : 'normal',
                                                                                display: '-webkit-box',
                                                                                WebkitLineClamp: 2,
                                                                                WebkitBoxOrient: 'vertical',
                                                                                overflow: 'hidden'
                                                                            }}>
                                                                                {sub.summary || "Summary pending..."}
                                                                            </Typography>
                                                                        </TableCell>
                                                                        <TableCell>
                                                                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                                                                {renderOriginalityChip(sub)}
                                                                                {sub.aiProbability !== null && sub.aiProbability !== undefined && (
                                                                                    <Typography variant="caption" sx={{ color: sub.aiProbability > 50 ? '#ff8080' : 'rgba(255,255,255,0.5)' }}>
                                                                                        AI Likelihood: {sub.aiProbability}%
                                                                                    </Typography>
                                                                                )}
                                                                                {sub.plagiarizedFrom && sub.plagiarizedFrom.length > 0 && (
                                                                                    <Typography variant="caption" color="error">
                                                                                        Matches: {sub.plagiarizedFrom.map(p => p.name).join(', ')}
                                                                                    </Typography>
                                                                                )}
                                                                            </Box>
                                                                        </TableCell>
                                                                        <TableCell>
                                                                            {sub.marks !== null && sub.marks !== undefined ? (
                                                                                <Box>
                                                                                    <Chip 
                                                                                        label={`${sub.marks} / 100`} 
                                                                                        color="primary" 
                                                                                        size="small" 
                                                                                        sx={{ fontWeight: 700 }}
                                                                                    />
                                                                                    {sub.feedback && (
                                                                                        <Typography variant="caption" display="block" sx={{ color: 'rgba(255,255,255,0.6)', mt: 0.5 }}>
                                                                                            "{sub.feedback}"
                                                                                        </Typography>
                                                                                    )}
                                                                                </Box>
                                                                            ) : (
                                                                                <Chip label="Ungraded" size="small" variant="outlined" sx={{ color: 'rgba(255,255,255,0.5)' }} />
                                                                            )}
                                                                        </TableCell>
                                                                        <TableCell sx={{ textAlign: 'center' }}>
                                                                            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                                                                                <Button 
                                                                                    size="small" 
                                                                                    variant="contained"
                                                                                    startIcon={<VisibilityIcon />}
                                                                                    onClick={() => handleOpenInspect(assignment, sub)}
                                                                                    sx={{ 
                                                                                        borderRadius: '8px',
                                                                                        textTransform: 'none',
                                                                                        fontWeight: 600,
                                                                                        fontSize: '0.8rem'
                                                                                    }}
                                                                                >
                                                                                    Review & Grade
                                                                                </Button>
                                                                                
                                                                                <Tooltip title="Run / Refresh AI Originality & Summary">
                                                                                    <IconButton 
                                                                                        size="small"
                                                                                        onClick={() => handleAnalyzeAi(sub._id, assignment._id)}
                                                                                        disabled={analyzingSubId === sub._id}
                                                                                        sx={{ 
                                                                                            backgroundColor: 'rgba(0, 102, 255, 0.1)',
                                                                                            color: 'primary.light',
                                                                                            borderRadius: '8px'
                                                                                        }}
                                                                                    >
                                                                                        {analyzingSubId === sub._id ? (
                                                                                            <CircularProgress size={16} color="inherit" />
                                                                                        ) : (
                                                                                            <AutoAwesomeIcon fontSize="small" />
                                                                                        )}
                                                                                    </IconButton>
                                                                                </Tooltip>
                                                                            </Box>
                                                                        </TableCell>
                                                                    </TableRow>
                                                                ))}

                                                                {(!submissions[assignment._id] || submissions[assignment._id].length === 0) && (
                                                                    <TableRow>
                                                                        <TableCell colSpan={5} sx={{ textAlign: 'center', py: 3, color: 'rgba(255,255,255,0.5)' }}>
                                                                            No students have submitted this assignment yet.
                                                                        </TableCell>
                                                                    </TableRow>
                                                                )}
                                                            </TableBody>
                                                        </Table>
                                                    </Box>
                                                </Collapse>
                                            </TableCell>
                                        </TableRow>
                                    </React.Fragment>
                                );
                            })}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            {/* Comprehensive Submission Review & AI Inspection Modal */}
            <Dialog 
                open={Boolean(inspectingSub)} 
                onClose={() => setInspectingSub(null)}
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
                            Submission Review: {inspectingSub?.student?.name}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', mt: 0.3 }}>
                            Assignment: <strong>{inspectingAssignment?.title}</strong> &bull; Roll: {inspectingSub?.student?.rollNum || 'N/A'} &bull; Submitted: {inspectingSub?.createdAt ? new Date(inspectingSub.createdAt).toLocaleString() : 'N/A'}
                        </Typography>
                    </Box>
                    <IconButton onClick={() => setInspectingSub(null)} sx={{ color: 'rgba(255,255,255,0.6)' }}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>

                <DialogContent sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
                    
                    {/* Section 1: AI Originality & Authenticity Inspection Card */}
                    <Box sx={{
                        p: 2.5,
                        borderRadius: '14px',
                        backgroundColor: 'background.paper',
                        border: '1px solid rgba(255, 255, 255, 0.12)',
                        boxShadow: '0 4px 16px rgba(0,0,0,0.2)'
                    }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <AutoAwesomeIcon sx={{ color: 'primary.light' }} />
                                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#fff' }}>
                                    AI Originality & Plagiarism Inspection
                                </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                {renderOriginalityChip(inspectingSub || {})}
                                <Button 
                                    size="small" 
                                    variant="outlined"
                                    startIcon={analyzingSubId === inspectingSub?._id ? <CircularProgress size={14} /> : <RefreshIcon />}
                                    disabled={analyzingSubId === inspectingSub?._id}
                                    onClick={() => handleAnalyzeAi(inspectingSub._id, inspectingAssignment?._id)}
                                    sx={{ borderRadius: '8px', textTransform: 'none', py: 0.3, px: 1.5 }}
                                >
                                    Re-Evaluate with AI
                                </Button>
                            </Box>
                        </Box>

                        <Grid container spacing={2} sx={{ mb: 2 }}>
                            {/* Originality Score */}
                            <Grid item xs={12} sm={4}>
                                <Box sx={{ p: 1.5, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '10px', textAlign: 'center' }}>
                                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
                                        Authenticity / Originality
                                    </Typography>
                                    <Typography variant="h4" sx={{ 
                                        fontWeight: 800, 
                                        mt: 0.5,
                                        color: inspectingSub?.originalityScore >= 75 ? '#00e676' : (inspectingSub?.originalityScore >= 50 ? '#ffb74d' : '#ff5252')
                                    }}>
                                        {inspectingSub?.originalityScore !== null && inspectingSub?.originalityScore !== undefined ? `${inspectingSub.originalityScore}%` : 'N/A'}
                                    </Typography>
                                    <LinearProgress 
                                        variant="determinate" 
                                        value={inspectingSub?.originalityScore || 0} 
                                        sx={{ 
                                            mt: 1, 
                                            borderRadius: 4, 
                                            height: 6,
                                            backgroundColor: 'rgba(255,255,255,0.1)',
                                            '& .MuiLinearProgress-bar': {
                                                backgroundColor: inspectingSub?.originalityScore >= 75 ? '#00e676' : (inspectingSub?.originalityScore >= 50 ? '#ffb74d' : '#ff5252')
                                            }
                                        }} 
                                    />
                                </Box>
                            </Grid>

                            {/* AI Probability */}
                            <Grid item xs={12} sm={4}>
                                <Box sx={{ p: 1.5, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '10px', textAlign: 'center' }}>
                                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
                                        AI-Generated Likelihood
                                    </Typography>
                                    <Typography variant="h4" sx={{ 
                                        fontWeight: 800, 
                                        mt: 0.5,
                                        color: inspectingSub?.aiProbability > 60 ? '#ff5252' : (inspectingSub?.aiProbability > 30 ? '#ffb74d' : '#00e676')
                                    }}>
                                        {inspectingSub?.aiProbability !== null && inspectingSub?.aiProbability !== undefined ? `${inspectingSub.aiProbability}%` : 'N/A'}
                                    </Typography>
                                    <LinearProgress 
                                        variant="determinate" 
                                        value={inspectingSub?.aiProbability || 0} 
                                        sx={{ 
                                            mt: 1, 
                                            borderRadius: 4, 
                                            height: 6,
                                            backgroundColor: 'rgba(255,255,255,0.1)',
                                            '& .MuiLinearProgress-bar': {
                                                backgroundColor: inspectingSub?.aiProbability > 60 ? '#ff5252' : (inspectingSub?.aiProbability > 30 ? '#ffb74d' : '#00e676')
                                            }
                                        }} 
                                    />
                                </Box>
                            </Grid>

                            {/* Peer Plagiarism */}
                            <Grid item xs={12} sm={4}>
                                <Box sx={{ p: 1.5, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '10px', textAlign: 'center' }}>
                                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
                                        Peer Similarity Match
                                    </Typography>
                                    <Typography variant="h4" sx={{ 
                                        fontWeight: 800, 
                                        mt: 0.5,
                                        color: (inspectingSub?.peerSimilarity || 0) > 60 ? '#ff5252' : '#00e676'
                                    }}>
                                        {inspectingSub?.peerSimilarity !== null && inspectingSub?.peerSimilarity !== undefined ? `${inspectingSub.peerSimilarity}%` : '0%'}
                                    </Typography>
                                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', mt: 1, display: 'block' }}>
                                        {inspectingSub?.plagiarizedFrom && inspectingSub?.plagiarizedFrom.length > 0 
                                            ? `Matches: ${inspectingSub.plagiarizedFrom.map(p => p.name).join(', ')}`
                                            : "No peer duplicates detected"}
                                    </Typography>
                                </Box>
                            </Grid>
                        </Grid>

                        {/* Detailed Analysis Note */}
                        {inspectingSub?.originalityDetails && (
                            <Box sx={{ p: 2, backgroundColor: 'rgba(0,0,0,0.25)', borderRadius: '8px', borderLeft: '3px solid #0066FF' }}>
                                <Typography variant="caption" sx={{ color: 'primary.light', fontWeight: 700, textTransform: 'uppercase' }}>
                                    Evaluation Notes & Reasoning:
                                </Typography>
                                <Typography variant="body2" sx={{ color: '#e0e0f0', mt: 0.5, lineHeight: 1.5 }}>
                                    {inspectingSub.originalityDetails}
                                </Typography>
                            </Box>
                        )}
                    </Box>

                    {/* Section 2: AI Executive Summary */}
                    <Box sx={{
                        p: 2.5,
                        borderRadius: '14px',
                        backgroundColor: 'rgba(255, 255, 255, 0.04)',
                        border: '1px solid rgba(255, 255, 255, 0.08)'
                    }}>
                        <Typography variant="subtitle2" sx={{ color: 'primary.light', fontWeight: 700, mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                            <AutoAwesomeIcon sx={{ fontSize: 18 }} /> Executive AI Summary
                        </Typography>
                        <Typography variant="body1" sx={{ color: '#f0f0ff', lineHeight: 1.6, fontStyle: inspectingSub?.summary === 'Summary unavailable.' ? 'italic' : 'normal' }}>
                            {inspectingSub?.summary || "Summary unavailable. Click 'Re-Evaluate with AI' above to generate."}
                        </Typography>
                    </Box>

                    {/* Section 3: Full Student Submission Reader */}
                    <Box sx={{
                        p: 2.5,
                        borderRadius: '14px',
                        backgroundColor: 'rgba(255, 255, 255, 0.03)',
                        border: '1px solid rgba(255, 255, 255, 0.08)'
                    }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                            <Typography variant="subtitle2" sx={{ color: 'rgba(255,255,255,0.7)', fontWeight: 700 }}>
                                Student's Submitted Content ({inspectingSub?.content ? inspectingSub.content.split(/\s+/).filter(Boolean).length : 0} words)
                            </Typography>
                            <Button 
                                size="small" 
                                startIcon={<ContentCopyIcon sx={{ fontSize: 16 }} />}
                                onClick={() => handleCopyContent(inspectingSub?.content || '')}
                                sx={{ textTransform: 'none', color: 'primary.light' }}
                            >
                                {copied ? "Copied!" : "Copy Content"}
                            </Button>
                        </Box>
                        <Box sx={{
                            maxHeight: 280,
                            overflowY: 'auto',
                            p: 2,
                            borderRadius: '10px',
                            backgroundColor: 'background.default',
                            border: '1px solid rgba(255, 255, 255, 0.05)',
                            whiteSpace: 'pre-wrap',
                            fontFamily: 'inherit',
                            fontSize: '0.95rem',
                            color: '#e5e5f5',
                            lineHeight: 1.7
                        }}>
                            {inspectingSub?.content}
                        </Box>
                    </Box>

                    {/* Section 4: Teacher Grade & Feedback */}
                    <Box sx={{
                        p: 2.5,
                        borderRadius: '14px',
                        backgroundColor: 'rgba(0, 102, 255, 0.12)',
                        border: '1px solid rgba(0, 102, 255, 0.3)'
                    }}>
                        <Typography variant="subtitle1" sx={{ color: '#fff', fontWeight: 700, mb: 2 }}>
                            Teacher Evaluation & Grade
                        </Typography>
                        
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={4}>
                                <TextField 
                                    label="Marks / 100" 
                                    type="number"
                                    value={gradeMarks} 
                                    onChange={(e) => setGradeMarks(e.target.value)}
                                    fullWidth
                                    inputProps={{ min: 0, max: 100 }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: '10px',
                                            backgroundColor: 'rgba(0,0,0,0.2)'
                                        }
                                    }}
                                />
                                <Box sx={{ display: 'flex', gap: 0.8, mt: 1, flexWrap: 'wrap' }}>
                                    {[95, 85, 75, 65].map(preset => (
                                        <Chip 
                                            key={preset}
                                            label={`${preset}`} 
                                            size="small" 
                                            onClick={() => setGradeMarks(preset)}
                                            clickable
                                            sx={{ backgroundColor: 'rgba(255,255,255,0.08)', color: '#fff' }}
                                        />
                                    ))}
                                </Box>
                            </Grid>
                            <Grid item xs={12} sm={8}>
                                <TextField 
                                    label="Feedback / Constructive Comments" 
                                    multiline
                                    rows={3}
                                    value={gradeFeedback} 
                                    onChange={(e) => setGradeFeedback(e.target.value)} 
                                    placeholder="Provide feedback on concepts, citations, or originality..."
                                    fullWidth
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: '10px',
                                            backgroundColor: 'rgba(0,0,0,0.2)'
                                        }
                                    }}
                                />
                            </Grid>
                        </Grid>
                    </Box>
                </DialogContent>

                <DialogActions sx={{ p: 2.5, borderTop: '1px solid rgba(255,255,255,0.08)', gap: 1 }}>
                    <Button onClick={() => setInspectingSub(null)} sx={{ color: 'rgba(255,255,255,0.7)', textTransform: 'none' }}>
                        Close
                    </Button>
                    <Button 
                        onClick={handleSaveGrade} 
                        variant="contained" 
                        disabled={savingGrade}
                        sx={{
                            fontWeight: 700,
                            borderRadius: '10px',
                            px: 3,
                            py: 1,
                            textTransform: 'none'
                        }}
                    >
                        {savingGrade ? <CircularProgress size={20} color="inherit" /> : "Save Grade & Feedback"}
                    </Button>
                </DialogActions>
            </Dialog>

            <Popup message={message} setShowPopup={setShowPopup} showPopup={showPopup} />
        </Box>
    );
};

export default TeacherAssignments;
