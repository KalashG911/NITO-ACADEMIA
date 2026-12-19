import React, { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import {
    Box, Paper, Typography, TextField, Button, CircularProgress,
    Grid, Chip, Avatar, InputAdornment, ToggleButtonGroup, ToggleButton, Divider
} from '@mui/material';
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import SearchIcon from '@mui/icons-material/Search';
import PersonIcon from '@mui/icons-material/Person';
import SchoolIcon from '@mui/icons-material/School';
import axios from 'axios';
import Popup from '../../components/Popup';

const TeacherComplain = () => {
    const { currentUser } = useSelector((state) => state.user);
    const teacherID = currentUser?._id;
    const schoolID = currentUser?.school?._id || currentUser?.school;

    const [complains, setComplains] = useState([]);
    const [loading, setLoading] = useState(false);

    // Submit form state
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [complaint, setComplaint] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Filter state
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    // Popup state
    const [showPopup, setShowPopup] = useState(false);
    const [message, setMessage] = useState('');

    const fetchComplains = useCallback(async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${process.env.REACT_APP_BASE_URL}/ComplainList/${schoolID}`);
            if (Array.isArray(res.data)) {
                setComplains(res.data);
            } else {
                setComplains([]);
            }
        } catch (error) {
            console.error('Error fetching complaints:', error);
        } finally {
            setLoading(false);
        }
    }, [schoolID]);

    useEffect(() => {
        if (schoolID) {
            fetchComplains();
        }
    }, [schoolID, fetchComplains]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!complaint.trim() || !date) {
            setMessage('Please select a date and enter your complaint.');
            setShowPopup(true);
            return;
        }

        setSubmitting(true);
        try {
            await axios.post(`${process.env.REACT_APP_BASE_URL}/ComplainCreate`, {
                user: teacherID,
                userModel: 'teacher',
                date,
                complaint: complaint.trim(),
                school: schoolID,
            });
            setMessage('Complaint submitted successfully!');
            setShowPopup(true);
            setComplaint('');
            fetchComplains();
        } catch (error) {
            console.error('Error submitting complaint:', error);
            setMessage('Failed to submit complaint. Please try again.');
            setShowPopup(true);
        } finally {
            setSubmitting(false);
        }
    };

    const filteredComplains = complains.filter((c) => {
        const authorName = c.user?.name?.toLowerCase() || '';
        const text = c.complaint?.toLowerCase() || '';
        const term = searchTerm.toLowerCase();
        const matchesSearch = authorName.includes(term) || text.includes(term);

        const isResolved = c.status === 'Resolved';
        if (statusFilter === 'pending') return matchesSearch && !isResolved;
        if (statusFilter === 'resolved') return matchesSearch && isResolved;
        return matchesSearch;
    });

    const pendingCount = complains.filter((c) => c.status !== 'Resolved').length;
    const resolvedCount = complains.filter((c) => c.status === 'Resolved').length;

    return (
        <Box sx={{ p: { xs: 2, md: 3 } }}>
            {/* Header Banner */}
            <Box
                sx={{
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
                    gap: 2,
                }}
            >
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: '#fff', letterSpacing: '-0.5px' }}>
                        Complaints & Issues
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', mt: 0.5 }}>
                        View school complaints and their resolution status, or raise a concern to the school administration.
                    </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1.5 }}>
                    <Chip
                        icon={<ReportProblemOutlinedIcon sx={{ fontSize: 16 }} />}
                        label={`${pendingCount} Pending`}
                        color="warning"
                        sx={{ fontWeight: 600 }}
                    />
                    <Chip
                        icon={<CheckCircleOutlineIcon sx={{ fontSize: 16 }} />}
                        label={`${resolvedCount} Resolved`}
                        color="success"
                        sx={{ fontWeight: 600 }}
                    />
                </Box>
            </Box>

            <Grid container spacing={3}>
                {/* Submit a Complaint Form */}
                <Grid item xs={12} md={4}>
                    <Paper
                        sx={{
                            p: 3,
                            backgroundColor: 'background.paper',
                            backdropFilter: 'blur(12px)',
                            borderRadius: '16px',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)',
                        }}
                    >
                        <Typography variant="h6" sx={{ color: '#fff', fontWeight: 700, mb: 0.5 }}>
                            Submit a Complaint
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', mb: 2.5 }}>
                            Report classroom equipment issues, student concerns, or administrative requests.
                        </Typography>

                        <form onSubmit={handleSubmit}>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                                <TextField
                                    fullWidth
                                    label="Date"
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    required
                                    InputLabelProps={{ shrink: true }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: '10px',
                                            backgroundColor: 'rgba(255, 255, 255, 0.02)',
                                        },
                                    }}
                                />
                                <TextField
                                    fullWidth
                                    label="Complaint Details"
                                    multiline
                                    rows={5}
                                    value={complaint}
                                    onChange={(e) => setComplaint(e.target.value)}
                                    placeholder="Describe the issue clearly..."
                                    required
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: '10px',
                                            backgroundColor: 'rgba(255, 255, 255, 0.02)',
                                        },
                                    }}
                                />
                                <Button
                                    type="submit"
                                    variant="contained"
                                    disabled={submitting}
                                    startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : null}
                                    sx={{
                                        fontWeight: 700,
                                        borderRadius: '10px',
                                        py: 1.2,
                                        textTransform: 'none',
                                    }}
                                >
                                    {submitting ? 'Submitting...' : 'Submit Complaint'}
                                </Button>
                            </Box>
                        </form>
                    </Paper>
                </Grid>

                {/* Complaints List */}
                <Grid item xs={12} md={8}>
                    <Paper
                        sx={{
                            p: 3,
                            backgroundColor: 'background.paper',
                            backdropFilter: 'blur(12px)',
                            borderRadius: '16px',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)',
                        }}
                    >
                        <Box
                            sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: 2,
                                mb: 3,
                            }}
                        >
                            <TextField
                                size="small"
                                placeholder="Search by name or complaint..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon sx={{ color: 'rgba(255,255,255,0.5)' }} />
                                        </InputAdornment>
                                    ),
                                }}
                                sx={{
                                    minWidth: 240,
                                    flexGrow: 1,
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: '10px',
                                        backgroundColor: 'rgba(255, 255, 255, 0.03)',
                                    },
                                }}
                            />

                            <ToggleButtonGroup
                                value={statusFilter}
                                exclusive
                                onChange={(_, val) => val && setStatusFilter(val)}
                                size="small"
                            >
                                <ToggleButton value="all" sx={{ textTransform: 'none', px: 2 }}>
                                    All ({complains.length})
                                </ToggleButton>
                                <ToggleButton value="pending" sx={{ textTransform: 'none', px: 2 }}>
                                    Pending ({pendingCount})
                                </ToggleButton>
                                <ToggleButton value="resolved" sx={{ textTransform: 'none', px: 2 }}>
                                    Resolved ({resolvedCount})
                                </ToggleButton>
                            </ToggleButtonGroup>
                        </Box>

                        {loading ? (
                            <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
                                <CircularProgress />
                            </Box>
                        ) : filteredComplains.length === 0 ? (
                            <Box sx={{ textAlign: 'center', py: 5 }}>
                                <Typography variant="h6" color="text.secondary">
                                    No complaints match your filter.
                                </Typography>
                            </Box>
                        ) : (
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                {filteredComplains.map((c) => {
                                    const isResolved = c.status === 'Resolved';
                                    const isTeacher = c.userModel === 'teacher';
                                    const dateObj = new Date(c.date);
                                    const dateStr =
                                        dateObj.toString() !== 'Invalid Date'
                                            ? dateObj.toLocaleDateString('en-US', {
                                                  month: 'short',
                                                  day: 'numeric',
                                                  year: 'numeric',
                                              })
                                            : 'Recent';

                                    return (
                                        <Paper
                                            key={c._id}
                                            sx={{
                                                p: 2.5,
                                                borderRadius: '12px',
                                                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                                                border: isResolved
                                                    ? '1px solid rgba(0, 230, 118, 0.25)'
                                                    : '1px solid rgba(255, 183, 77, 0.25)',
                                            }}
                                        >
                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'center',
                                                    flexWrap: 'wrap',
                                                    gap: 1.5,
                                                    mb: 1.5,
                                                }}
                                            >
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                    <Avatar
                                                        sx={{
                                                            width: 36,
                                                            height: 36,
                                                            bgcolor: isTeacher ? 'primary.dark' : 'primary.main',
                                                        }}
                                                    >
                                                        {isTeacher ? <SchoolIcon fontSize="small" /> : <PersonIcon fontSize="small" />}
                                                    </Avatar>
                                                    <Box>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#fff' }}>
                                                                {c.user?.name || (isTeacher ? 'Teacher' : 'Student')}
                                                            </Typography>
                                                            <Chip
                                                                label={isTeacher ? 'Teacher' : 'Student'}
                                                                size="small"
                                                                sx={{
                                                                    height: 20,
                                                                    fontSize: '0.7rem',
                                                                    backgroundColor: isTeacher
                                                                        ? 'rgba(118, 75, 162, 0.3)'
                                                                        : 'rgba(79, 172, 254, 0.2)',
                                                                    color: '#fff',
                                                                }}
                                                            />
                                                        </Box>
                                                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                                                            Filed on {dateStr}
                                                        </Typography>
                                                    </Box>
                                                </Box>

                                                <Chip
                                                    label={isResolved ? 'Resolved' : 'Pending'}
                                                    color={isResolved ? 'success' : 'warning'}
                                                    size="small"
                                                    sx={{ fontWeight: 600 }}
                                                />
                                            </Box>

                                            <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)', mb: 1.5 }} />

                                            <Typography variant="body1" sx={{ color: '#e5e5f5', lineHeight: 1.6 }}>
                                                {c.complaint}
                                            </Typography>
                                        </Paper>
                                    );
                                })}
                            </Box>
                        )}
                    </Paper>
                </Grid>
            </Grid>

            <Popup message={message} setShowPopup={setShowPopup} showPopup={showPopup} />
        </Box>
    );
};

export default TeacherComplain;
