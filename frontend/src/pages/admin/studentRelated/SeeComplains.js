import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Paper, Box, Typography, TextField, InputAdornment, Grid, Card,
    CardContent, CardActions, Chip, ToggleButtonGroup, ToggleButton,
    CircularProgress, Divider, Avatar, Button, Tooltip, IconButton
} from '@mui/material';
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import SearchIcon from '@mui/icons-material/Search';
import ViewModuleIcon from '@mui/icons-material/ViewModule';
import ViewListIcon from '@mui/icons-material/ViewList';
import FilterListIcon from '@mui/icons-material/FilterList';
import PersonIcon from '@mui/icons-material/Person';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import ReplayIcon from '@mui/icons-material/Replay';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';

import { getAllComplains } from '../../../redux/complainRelated/complainHandle';
import TableTemplate from '../../../components/TableTemplate';
import Popup from '../../../components/Popup';
import axios from 'axios';

const SeeComplains = () => {
    const dispatch = useDispatch();
    const { complainsList, loading, error, response } = useSelector((state) => state.complain);
    const { currentUser } = useSelector((state) => state.user);
    const adminID = currentUser?._id;

    const [searchTerm, setSearchTerm] = useState('');
    const [viewMode, setViewMode] = useState('grid');
    const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'pending', 'resolved'
    const [resolvedMap, setResolvedMap] = useState({});
    const [showPopup, setShowPopup] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (adminID) {
            dispatch(getAllComplains(adminID, "Complain"));
        }
    }, [adminID, dispatch]);

    useEffect(() => {
        if (Array.isArray(complainsList)) {
            const initialMap = {};
            complainsList.forEach(c => {
                if (c.status === 'Resolved') {
                    initialMap[c._id] = true;
                }
            });
            setResolvedMap(initialMap);
        }
    }, [complainsList]);

    const toggleResolveStatus = async (id) => {
        const nextStatus = !resolvedMap[id];
        try {
            await axios.put(`${process.env.REACT_APP_BASE_URL}/ComplainStatus/${id}`, {
                status: nextStatus ? 'Resolved' : 'Pending',
                adminID
            });
            setResolvedMap(prev => ({
                ...prev,
                [id]: nextStatus
            }));
            setMessage(nextStatus ? "Complaint marked as Resolved & Addressed." : "Complaint reopened for review.");
            setShowPopup(true);
        } catch (err) {
            setMessage("Failed to update complaint status.");
            setShowPopup(true);
        }
    };

    // Filter complains
    const filteredComplains = Array.isArray(complainsList) ? complainsList.filter(complain => {
        const studentName = complain.user?.name?.toLowerCase() || '';
        const complaintText = complain.complaint?.toLowerCase() || '';
        const term = searchTerm.toLowerCase();
        const matchesSearch = studentName.includes(term) || complaintText.includes(term);

        const isResolved = !!resolvedMap[complain._id];
        if (statusFilter === 'pending') return matchesSearch && !isResolved;
        if (statusFilter === 'resolved') return matchesSearch && isResolved;
        return matchesSearch;
    }) : [];

    const totalCount = Array.isArray(complainsList) ? complainsList.length : 0;
    const resolvedCount = Object.values(resolvedMap).filter(Boolean).length;
    const pendingCount = Math.max(0, totalCount - resolvedCount);

    const complainColumns = [
        { id: 'user', label: 'Filed By', minWidth: 200 },
        { id: 'complaint', label: 'Complaint Text', minWidth: 280 },
        { id: 'date', label: 'Filed Date', minWidth: 140 },
        { id: 'status', label: 'Status', minWidth: 140 },
    ];

    const complainRows = filteredComplains.map((complain) => {
        const date = new Date(complain.date);
        const dateString = date.toString() !== "Invalid Date"
            ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
            : "Recent";
        const isResolved = !!resolvedMap[complain._id] || complain.status === 'Resolved';
        const roleLabel = complain.userModel === 'teacher' ? 'Teacher' : 'Student';
        const authorName = complain.user?.name || `Anonymous ${roleLabel}`;
        return {
            user: `${authorName} (${roleLabel})`,
            complaint: complain.complaint,
            date: dateString,
            status: isResolved ? 'Resolved' : 'Pending Review',
            id: complain._id,
            isResolved
        };
    });

    const ComplainButtonHaver = ({ row }) => {
        return (
            <Button
                variant={row.isResolved ? "outlined" : "contained"}
                size="small"
                color={row.isResolved ? "secondary" : "success"}
                startIcon={row.isResolved ? <ReplayIcon /> : <DoneAllIcon />}
                onClick={() => toggleResolveStatus(row.id)}
                sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600 }}
            >
                {row.isResolved ? "Reopen" : "Mark Resolved"}
            </Button>
        );
    };

    return (
        <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: '1400px', margin: '0 auto' }}>
            {/* Top Modern Banner */}
            <Box sx={{
                mb: 4,
                p: { xs: 2.5, md: 3.5 },
                borderRadius: '24px',
                backgroundColor: 'background.paper',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 2.5
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
                    <Box sx={{
                        width: 60,
                        height: 60,
                        borderRadius: '18px',
                        backgroundColor: 'primary.main',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 4px 20px rgba(0, 102, 255, 0.35)'
                    }}>
                        <ReportProblemOutlinedIcon sx={{ fontSize: 34, color: '#fff' }} />
                    </Box>
                    <Box>
                        <Typography variant="h4" sx={{ fontWeight: 700, color: '#fff', letterSpacing: '0.5px' }}>
                            Student Grievances & Feedback
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                            Review, address, and track student feedback and campus reports
                        </Typography>
                    </Box>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                    <Chip
                        label={`${totalCount} Total`}
                        sx={{ backgroundColor: 'rgba(255,255,255,0.08)', color: '#fff', fontWeight: 600, py: 2 }}
                    />
                    <Chip
                        label={`${pendingCount} Pending`}
                        color="warning"
                        variant="outlined"
                        sx={{ fontWeight: 600, py: 2 }}
                    />
                    <Chip
                        label={`${resolvedCount} Resolved`}
                        color="success"
                        variant="outlined"
                        sx={{ fontWeight: 600, py: 2 }}
                    />
                </Box>
            </Box>

            {/* Controls Bar */}
            <Paper sx={{
                p: 2,
                mb: 4,
                borderRadius: '18px',
                background: 'rgba(30, 30, 46, 0.65)',
                backdropFilter: 'blur(16px)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 2
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', flexGrow: 1 }}>
                    <TextField
                        placeholder="Search by student name or keyword..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        size="small"
                        sx={{
                            width: { xs: '100%', sm: 320 },
                            '& .MuiOutlinedInput-root': {
                                borderRadius: '12px',
                                background: 'rgba(255, 255, 255, 0.04)',
                            }
                        }}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon sx={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                                </InputAdornment>
                            ),
                        }}
                    />

                    <ToggleButtonGroup
                        value={statusFilter}
                        exclusive
                        onChange={(e, val) => val && setStatusFilter(val)}
                        size="small"
                        sx={{
                            background: 'rgba(255, 255, 255, 0.04)',
                            borderRadius: '12px',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            '& .MuiToggleButton-root': {
                                color: 'rgba(255, 255, 255, 0.7)',
                                px: 2,
                                '&.Mui-selected': {
                                    color: 'primary.light',
                                    background: 'rgba(0, 102, 255, 0.15)'
                                }
                            }
                        }}
                    >
                        <ToggleButton value="all">All</ToggleButton>
                        <ToggleButton value="pending">Pending</ToggleButton>
                        <ToggleButton value="resolved">Resolved</ToggleButton>
                    </ToggleButtonGroup>
                </Box>

                <ToggleButtonGroup
                    value={viewMode}
                    exclusive
                    onChange={(e, next) => next && setViewMode(next)}
                    size="small"
                    sx={{
                        background: 'rgba(255, 255, 255, 0.04)',
                        borderRadius: '12px',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        '& .MuiToggleButton-root': {
                            color: 'rgba(255, 255, 255, 0.7)',
                            px: 2,
                            '&.Mui-selected': {
                                color: 'primary.light',
                                background: 'rgba(0, 102, 255, 0.15)'
                            }
                        }
                    }}
                >
                    <ToggleButton value="grid">
                        <ViewModuleIcon sx={{ mr: 1, fontSize: 20 }} /> Cards
                    </ToggleButton>
                    <ToggleButton value="table">
                        <ViewListIcon sx={{ mr: 1, fontSize: 20 }} /> Table
                    </ToggleButton>
                </ToggleButtonGroup>
            </Paper>

            {/* Main Content Area */}
            {loading ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 10 }}>
                    <CircularProgress size={50} sx={{ color: '#f5576c', mb: 2 }} />
                    <Typography sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>Loading grievances...</Typography>
                </Box>
            ) : (
                <>
                    {/* Empty State */}
                    {(!complainsList || complainsList.length === 0 || response) ? (
                        <Paper sx={{
                            p: { xs: 4, md: 8 },
                            textAlign: 'center',
                            borderRadius: '24px',
                            background: 'rgba(30, 30, 46, 0.65)',
                            backdropFilter: 'blur(20px)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            boxShadow: '0 12px 40px rgba(0, 0, 0, 0.3)',
                            maxWidth: '650px',
                            margin: '40px auto'
                        }}>
                            <Box sx={{
                                width: 90,
                                height: 90,
                                borderRadius: '50%',
                                background: 'rgba(0, 230, 118, 0.15)',
                                border: '2px dashed rgba(0, 230, 118, 0.5)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 24px auto'
                            }}>
                                <CheckCircleOutlineIcon sx={{ fontSize: 50, color: '#00e676' }} />
                            </Box>
                            <Typography variant="h5" sx={{ fontWeight: 700, color: '#fff', mb: 1.5 }}>
                                All Clear! No Complaints Filed
                            </Typography>
                            <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.65)', mb: 3, lineHeight: 1.6 }}>
                                There are currently no active grievances or complaints reported by students. Campus operations and classes are running peacefully.
                            </Typography>
                            <Button
                                variant="outlined"
                                color="primary"
                                startIcon={<ReplayIcon />}
                                onClick={() => adminID && dispatch(getAllComplains(adminID, "Complain"))}
                                sx={{ borderRadius: '12px', px: 3, py: 1 }}
                            >
                                Refresh Status
                            </Button>
                        </Paper>
                    ) : (
                        <>
                            {/* Cards View */}
                            {viewMode === 'grid' && (
                                <Grid container spacing={3}>
                                    {filteredComplains.map((complain) => {
                                        const isResolved = !!resolvedMap[complain._id];
                                        const date = new Date(complain.date);
                                        const formattedDate = date.toString() !== "Invalid Date"
                                            ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                                            : "Recent";
                                        const studentName = complain.user?.name || 'Anonymous Student';

                                        return (
                                            <Grid item xs={12} sm={6} md={4} key={complain._id}>
                                                <Card sx={{
                                                    borderRadius: '20px',
                                                    height: '100%',
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    justifyContent: 'space-between',
                                                    background: 'rgba(30, 30, 46, 0.75)',
                                                    backdropFilter: 'blur(16px)',
                                                    border: isResolved 
                                                        ? '1px solid rgba(0, 230, 118, 0.3)' 
                                                        : '1px solid rgba(255, 179, 0, 0.3)',
                                                    boxShadow: isResolved
                                                        ? '0 8px 24px rgba(0, 230, 118, 0.15)'
                                                        : '0 8px 24px rgba(255, 179, 0, 0.15)',
                                                    transition: 'transform 0.25s ease',
                                                    '&:hover': {
                                                        transform: 'translateY(-4px)'
                                                    }
                                                }}>
                                                    <CardContent sx={{ p: 3 }}>
                                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                                <Avatar sx={{
                                                                    width: 38,
                                                                    height: 38,
                                                                    bgcolor: isResolved ? 'rgba(0, 230, 118, 0.2)' : 'rgba(255, 179, 0, 0.2)',
                                                                    color: isResolved ? '#00e676' : '#ffb300',
                                                                    fontWeight: 700
                                                                }}>
                                                                    {studentName.charAt(0)}
                                                                </Avatar>
                                                                <Box>
                                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#fff' }}>
                                                                            {studentName}
                                                                        </Typography>
                                                                        <Chip
                                                                            label={complain.userModel === 'teacher' ? 'Teacher' : 'Student'}
                                                                            size="small"
                                                                            sx={{
                                                                                height: 20,
                                                                                fontSize: '0.7rem',
                                                                                fontWeight: 600,
                                                                                backgroundColor: complain.userModel === 'teacher'
                                                                                    ? 'rgba(118, 75, 162, 0.35)'
                                                                                    : 'rgba(79, 172, 254, 0.2)',
                                                                                color: '#fff'
                                                                            }}
                                                                        />
                                                                    </Box>
                                                                    <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                                                                        {formattedDate}
                                                                    </Typography>
                                                                </Box>
                                                            </Box>

                                                            <Chip
                                                                label={isResolved ? "Resolved" : "Pending"}
                                                                size="small"
                                                                color={isResolved ? "success" : "warning"}
                                                                sx={{ fontWeight: 700, borderRadius: '6px' }}
                                                            />
                                                        </Box>

                                                        {/* Complaint Quote Bubble */}
                                                        <Box sx={{
                                                            p: 2,
                                                            borderRadius: '12px',
                                                            background: 'rgba(255, 255, 255, 0.03)',
                                                            border: '1px solid rgba(255, 255, 255, 0.06)',
                                                            position: 'relative',
                                                            mt: 1.5
                                                        }}>
                                                            <FormatQuoteIcon sx={{
                                                                position: 'absolute',
                                                                right: 8,
                                                                bottom: 8,
                                                                opacity: 0.15,
                                                                fontSize: 32,
                                                                color: '#fff'
                                                            }} />
                                                            <Typography variant="body2" sx={{
                                                                color: 'rgba(255, 255, 255, 0.85)',
                                                                lineHeight: 1.6,
                                                                fontStyle: 'italic'
                                                            }}>
                                                                "{complain.complaint}"
                                                            </Typography>
                                                        </Box>
                                                    </CardContent>

                                                    <Box>
                                                        <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />
                                                        <CardActions sx={{ px: 3, py: 2, justifyContent: 'space-between' }}>
                                                            <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.4)' }}>
                                                                Case ID: #{complain._id.substring(complain._id.length - 6).toUpperCase()}
                                                            </Typography>
                                                            <Button
                                                                size="small"
                                                                variant={isResolved ? "outlined" : "contained"}
                                                                color={isResolved ? "secondary" : "success"}
                                                                startIcon={isResolved ? <ReplayIcon /> : <DoneAllIcon />}
                                                                onClick={() => toggleResolveStatus(complain._id)}
                                                                sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600 }}
                                                            >
                                                                {isResolved ? "Reopen Case" : "Resolve"}
                                                            </Button>
                                                        </CardActions>
                                                    </Box>
                                                </Card>
                                            </Grid>
                                        );
                                    })}
                                </Grid>
                            )}

                            {/* Table View */}
                            {viewMode === 'table' && (
                                <Paper sx={{ width: '100%', overflow: 'hidden', borderRadius: '18px' }}>
                                    <TableTemplate
                                        buttonHaver={ComplainButtonHaver}
                                        columns={complainColumns}
                                        rows={complainRows}
                                    />
                                </Paper>
                            )}
                        </>
                    )}
                </>
            )}

            <Popup message={message} setShowPopup={setShowPopup} showPopup={showPopup} />
        </Box>
    );
};

export default SeeComplains;