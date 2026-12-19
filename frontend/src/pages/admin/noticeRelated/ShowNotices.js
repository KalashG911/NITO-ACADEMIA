import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from "react-router-dom";
import {
    Paper, Box, IconButton, Typography, Button, TextField,
    InputAdornment, Grid, Card, CardContent, CardActions, Chip,
    ToggleButtonGroup, ToggleButton, CircularProgress, Divider, Tooltip
} from '@mui/material';
import NoteAddIcon from '@mui/icons-material/NoteAdd';
import DeleteIcon from "@mui/icons-material/Delete";
import SearchIcon from '@mui/icons-material/Search';
import CampaignIcon from '@mui/icons-material/Campaign';
import EventNoteIcon from '@mui/icons-material/EventNote';
import ViewModuleIcon from '@mui/icons-material/ViewModule';
import ViewListIcon from '@mui/icons-material/ViewList';
import PushPinIcon from '@mui/icons-material/PushPin';

import { getAllNotices } from '../../../redux/noticeRelated/noticeHandle';
import { deleteUser } from '../../../redux/userRelated/userHandle';
import TableTemplate from '../../../components/TableTemplate';
import SpeedDialTemplate from '../../../components/SpeedDialTemplate';
import Popup from '../../../components/Popup';

const ShowNotices = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { noticesList, loading, error, response } = useSelector((state) => state.notice);
    const { currentUser } = useSelector((state) => state.user);
    const adminID = currentUser?._id;

    const [searchTerm, setSearchTerm] = useState('');
    const [viewMode, setViewMode] = useState('grid');
    const [showPopup, setShowPopup] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (adminID) {
            dispatch(getAllNotices(adminID, "Notice"));
        }
    }, [adminID, dispatch]);

    const deleteHandler = (deleteID, address) => {
        dispatch(deleteUser(deleteID, address))
            .then(() => {
                dispatch(getAllNotices(adminID, "Notice"));
                setMessage("Notice deleted successfully");
                setShowPopup(true);
            })
            .catch(() => {
                setMessage("Unable to delete notice");
                setShowPopup(true);
            });
    };

    // Filter notices by title or content
    const filteredNotices = Array.isArray(noticesList) ? noticesList.filter(notice => {
        const title = notice.title?.toLowerCase() || '';
        const details = notice.details?.toLowerCase() || '';
        const term = searchTerm.toLowerCase();
        return title.includes(term) || details.includes(term);
    }) : [];

    const noticeColumns = [
        { id: 'title', label: 'Notice Title', minWidth: 200 },
        { id: 'details', label: 'Announcement Details', minWidth: 280 },
        { id: 'date', label: 'Publish Date', minWidth: 140 },
    ];

    const noticeRows = filteredNotices.map((notice) => {
        const date = new Date(notice.date);
        const dateString = date.toString() !== "Invalid Date" 
            ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) 
            : "Recent";
        return {
            title: notice.title,
            details: notice.details,
            date: dateString,
            id: notice._id,
        };
    });

    const NoticeButtonHaver = ({ row }) => {
        return (
            <Tooltip title="Delete Notice">
                <IconButton onClick={() => deleteHandler(row.id, "Notice")} sx={{ color: '#ff5252' }}>
                    <DeleteIcon fontSize="small" />
                </IconButton>
            </Tooltip>
        );
    };

    const actions = [
        {
            icon: <NoteAddIcon color="primary" />,
            name: 'Add New Notice',
            action: () => navigate("/Admin/addnotice")
        },
        {
            icon: <DeleteIcon color="error" />,
            name: 'Delete All Notices',
            action: () => deleteHandler(adminID, "Notices")
        }
    ];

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
                        <CampaignIcon sx={{ fontSize: 34, color: '#FFFFFF' }} />
                    </Box>
                    <Box>
                        <Typography variant="h4" sx={{ fontWeight: 700, color: '#fff', letterSpacing: '0.5px' }}>
                            Notice Board
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                            Broadcast official circulars, exam schedules, and institutional announcements
                        </Typography>
                    </Box>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Chip
                        icon={<EventNoteIcon color="primary" />}
                        label={`${filteredNotices.length} ${filteredNotices.length === 1 ? 'Notice' : 'Notices'}`}
                        sx={{
                            backgroundColor: 'rgba(255, 255, 255, 0.08)',
                            color: '#fff',
                            fontWeight: 600,
                            border: '1px solid rgba(255, 255, 255, 0.15)',
                            px: 1,
                            py: 2.2
                        }}
                    />
                    <Button
                        variant="contained"
                        startIcon={<NoteAddIcon />}
                        onClick={() => navigate("/Admin/addnotice")}
                        sx={{
                            px: 3,
                            py: 1.2,
                            fontWeight: 700,
                            borderRadius: '12px',
                            backgroundColor: 'primary.main',
                        }}
                    >
                        Add Notice
                    </Button>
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
                <TextField
                    placeholder="Search notices by keyword or title..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    size="small"
                    sx={{
                        width: { xs: '100%', sm: 340 },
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
                    <CircularProgress size={50} sx={{ color: '#FF6B6B', mb: 2 }} />
                    <Typography sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>Loading announcements...</Typography>
                </Box>
            ) : (
                <>
                    {/* Empty State */}
                    {(!noticesList || noticesList.length === 0 || response) ? (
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
                                background: 'rgba(255, 107, 107, 0.15)',
                                border: '2px dashed rgba(255, 107, 107, 0.5)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 24px auto'
                            }}>
                                <CampaignIcon sx={{ fontSize: 46, color: '#FF6B6B' }} />
                            </Box>
                            <Typography variant="h5" sx={{ fontWeight: 700, color: '#fff', mb: 1.5 }}>
                                No Announcements Posted Yet
                            </Typography>
                            <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.65)', mb: 4, lineHeight: 1.6 }}>
                                Keep all teachers, students, and campus staff synchronized by posting official circulars, exam dates, or holiday notices.
                            </Typography>
                            <Button
                                variant="contained"
                                startIcon={<NoteAddIcon />}
                                onClick={() => navigate("/Admin/addnotice")}
                                sx={{
                                    px: 4,
                                    py: 1.5,
                                    fontWeight: 700,
                                    fontSize: '1rem',
                                    borderRadius: '12px',
                                    backgroundColor: 'primary.main',
                                    boxShadow: '0 6px 20px rgba(0, 102, 255, 0.35)',
                                    '&:hover': {
                                        backgroundColor: 'primary.dark',
                                    }
                                }}
                            >
                                Post Your First Notice
                            </Button>
                        </Paper>
                    ) : (
                        <>
                            {/* Cards Feed View */}
                            {viewMode === 'grid' && (
                                <Grid container spacing={3}>
                                    {filteredNotices.map((notice) => {
                                        const date = new Date(notice.date);
                                        const formattedDate = date.toString() !== "Invalid Date"
                                            ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                                            : "Notice";
                                        return (
                                            <Grid item xs={12} sm={6} md={4} key={notice._id}>
                                                <Card sx={{
                                                    borderRadius: '20px',
                                                    height: '100%',
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    justifyContent: 'space-between',
                                                    background: 'rgba(30, 30, 46, 0.75)',
                                                    backdropFilter: 'blur(16px)',
                                                    border: '1px solid rgba(255, 255, 255, 0.1)',
                                                    transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                                                    '&:hover': {
                                                        transform: 'translateY(-4px)',
                                                        boxShadow: '0 12px 30px rgba(255, 107, 107, 0.25)',
                                                        borderColor: 'rgba(255, 107, 107, 0.4)'
                                                    }
                                                }}>
                                                    <CardContent sx={{ p: 3 }}>
                                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                                            <Chip
                                                                icon={<PushPinIcon sx={{ fontSize: '14px !important', color: '#ffb300' }} />}
                                                                label="Official Circular"
                                                                size="small"
                                                                sx={{
                                                                    backgroundColor: 'rgba(255, 179, 0, 0.15)',
                                                                    color: '#ffb300',
                                                                    fontWeight: 600,
                                                                    borderRadius: '6px'
                                                                }}
                                                            />
                                                            <Chip
                                                                label={formattedDate}
                                                                size="small"
                                                                variant="outlined"
                                                                sx={{
                                                                    borderColor: 'rgba(255, 255, 255, 0.2)',
                                                                    color: 'rgba(255, 255, 255, 0.7)',
                                                                    fontSize: '0.75rem'
                                                                }}
                                                            />
                                                        </Box>
                                                        <Typography variant="h6" sx={{ fontWeight: 700, color: '#fff', mb: 1.5, lineHeight: 1.3 }}>
                                                            {notice.title}
                                                        </Typography>
                                                        <Typography variant="body2" sx={{
                                                            color: 'rgba(255, 255, 255, 0.7)',
                                                            lineHeight: 1.6,
                                                            whiteSpace: 'pre-wrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            display: '-webkit-box',
                                                            WebkitLineClamp: 4,
                                                            WebkitBoxOrient: 'vertical'
                                                        }}>
                                                            {notice.details}
                                                        </Typography>
                                                    </CardContent>
                                                    <Box>
                                                        <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />
                                                        <CardActions sx={{ px: 3, py: 1.5, justifyContent: 'space-between' }}>
                                                            <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.4)' }}>
                                                                Posted by Administration
                                                            </Typography>
                                                            <IconButton
                                                                size="small"
                                                                onClick={() => deleteHandler(notice._id, "Notice")}
                                                                sx={{ color: '#ff5252' }}
                                                            >
                                                                <DeleteIcon fontSize="small" />
                                                            </IconButton>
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
                                        buttonHaver={NoticeButtonHaver}
                                        columns={noticeColumns}
                                        rows={noticeRows}
                                    />
                                </Paper>
                            )}

                            <SpeedDialTemplate actions={actions} />
                        </>
                    )}
                </>
            )}

            <Popup message={message} setShowPopup={setShowPopup} showPopup={showPopup} />
        </Box>
    );
};

export default ShowNotices;