import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from "react-router-dom";
import { getSubjectList } from '../../../redux/sclassRelated/sclassHandle';
import {
    Paper, Box, IconButton, Typography, Button, TextField,
    InputAdornment, Grid, Card, CardContent, CardActions, Chip,
    ToggleButtonGroup, ToggleButton, CircularProgress, Divider, Tooltip
} from '@mui/material';
import DeleteIcon from "@mui/icons-material/Delete";
import PostAddIcon from '@mui/icons-material/PostAdd';
import SearchIcon from '@mui/icons-material/Search';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import ViewModuleIcon from '@mui/icons-material/ViewModule';
import ViewListIcon from '@mui/icons-material/ViewList';
import VisibilityIcon from '@mui/icons-material/Visibility';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import ClassOutlinedIcon from '@mui/icons-material/ClassOutlined';

import TableTemplate from '../../../components/TableTemplate';
import SpeedDialTemplate from '../../../components/SpeedDialTemplate';
import Popup from '../../../components/Popup';

const ShowSubjects = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { subjectsList, loading, error, response } = useSelector((state) => state.sclass);
    const { currentUser } = useSelector((state) => state.user);
    const adminID = currentUser?._id;

    const [searchTerm, setSearchTerm] = useState('');
    const [viewMode, setViewMode] = useState('grid');
    const [showPopup, setShowPopup] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (adminID) {
            dispatch(getSubjectList(adminID, "AllSubjects"));
        }
    }, [adminID, dispatch]);

    const deleteHandler = (deleteID, address) => {
        setMessage("Subject deletion is restricted in demo mode to protect class syllabi.");
        setShowPopup(true);
    };

    // Filter subjects by name or class
    const filteredSubjects = Array.isArray(subjectsList) ? subjectsList.filter(subject => {
        const subName = subject.subName?.toLowerCase() || '';
        const className = subject.sclassName?.sclassName?.toLowerCase() || '';
        const term = searchTerm.toLowerCase();
        return subName.includes(term) || className.includes(term);
    }) : [];

    const subjectColumns = [
        { id: 'subName', label: 'Subject Name', minWidth: 180 },
        { id: 'sessions', label: 'Sessions', minWidth: 120 },
        { id: 'sclassName', label: 'Assigned Class', minWidth: 180 },
    ];

    const subjectRows = filteredSubjects.map((subject) => ({
        subName: subject.subName,
        sessions: `${subject.sessions || 0} Lectures`,
        sclassName: subject.sclassName?.sclassName || 'General',
        sclassID: subject.sclassName?._id,
        id: subject._id,
    }));

    const SubjectsButtonHaver = ({ row }) => {
        return (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                <Tooltip title="View Subject Details">
                    <Button
                        variant="outlined"
                        size="small"
                        color="primary"
                        startIcon={<VisibilityIcon />}
                        onClick={() => navigate(`/Admin/subjects/subject/${row.sclassID}/${row.id}`)}
                        sx={{ borderRadius: '8px' }}
                    >
                        View
                    </Button>
                </Tooltip>
                <Tooltip title="Delete Subject">
                    <IconButton size="small" onClick={() => deleteHandler(row.id, "Subject")} sx={{ color: '#ff5252' }}>
                        <DeleteIcon fontSize="small" />
                    </IconButton>
                </Tooltip>
            </Box>
        );
    };

    const actions = [
        {
            icon: <PostAddIcon color="primary" />,
            name: 'Add New Subject',
            action: () => navigate("/Admin/subjects/chooseclass")
        },
        {
            icon: <DeleteIcon color="error" />,
            name: 'Delete All Subjects',
            action: () => deleteHandler(adminID, "Subjects")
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
                        <MenuBookIcon sx={{ fontSize: 34, color: '#fff' }} />
                    </Box>
                    <Box>
                        <Typography variant="h4" sx={{ fontWeight: 700, color: '#fff', letterSpacing: '0.5px' }}>
                            Academic Subjects
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                            Manage course curriculum, lecture sessions, and class associations
                        </Typography>
                    </Box>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Chip
                        icon={<MenuBookIcon color="primary" />}
                        label={`${filteredSubjects.length} ${filteredSubjects.length === 1 ? 'Subject' : 'Subjects'}`}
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
                        startIcon={<PostAddIcon />}
                        onClick={() => navigate("/Admin/subjects/chooseclass")}
                        sx={{
                            px: 3,
                            py: 1.2,
                            fontWeight: 700,
                            borderRadius: '12px',
                            backgroundColor: 'primary.main',
                        }}
                    >
                        Add Subjects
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
                    placeholder="Search subject by name or class..."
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
                    <CircularProgress size={50} color="primary" sx={{ mb: 2 }} />
                    <Typography sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>Loading subjects...</Typography>
                </Box>
            ) : (
                <>
                    {/* Empty State */}
                    {(!subjectsList || subjectsList.length === 0 || response) ? (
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
                                background: 'rgba(142, 84, 233, 0.15)',
                                border: '2px dashed rgba(142, 84, 233, 0.5)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 24px auto'
                            }}>
                                <MenuBookIcon sx={{ fontSize: 46, color: 'primary.main' }} />
                            </Box>
                            <Typography variant="h5" sx={{ fontWeight: 700, color: '#fff', mb: 1.5 }}>
                                No Subjects Added Yet
                            </Typography>
                            <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.65)', mb: 4, lineHeight: 1.6 }}>
                                Subjects represent course modules taught across your classes. Select a class to add syllabus modules and session plans.
                            </Typography>
                            <Button
                                variant="contained"
                                startIcon={<PostAddIcon />}
                                onClick={() => navigate("/Admin/subjects/chooseclass")}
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
                                Add Your First Subject
                            </Button>
                        </Paper>
                    ) : (
                        <>
                            {/* Cards Grid View */}
                            {viewMode === 'grid' && (
                                <Grid container spacing={3}>
                                    {filteredSubjects.map((subject) => (
                                        <Grid item xs={12} sm={6} md={4} key={subject._id}>
                                            <Card sx={{
                                                borderRadius: '20px',
                                                background: 'rgba(30, 30, 46, 0.75)',
                                                backdropFilter: 'blur(16px)',
                                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                                transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                                                '&:hover': {
                                                    transform: 'translateY(-4px)',
                                                    boxShadow: '0 12px 30px rgba(142, 84, 233, 0.35)',
                                                    borderColor: 'rgba(142, 84, 233, 0.5)'
                                                }
                                            }}>
                                                <CardContent sx={{ p: 3 }}>
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                                                        <Box sx={{
                                                            width: 46,
                                                            height: 46,
                                                            borderRadius: '14px',
                                                            background: 'rgba(142, 84, 233, 0.2)',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            color: '#b085f5'
                                                        }}>
                                                            <MenuBookIcon fontSize="medium" />
                                                        </Box>
                                                        <Chip
                                                            icon={<ClassOutlinedIcon style={{ fontSize: 16 }} />}
                                                            label={subject.sclassName?.sclassName || 'Class'}
                                                            size="small"
                                                            color="primary"
                                                            variant="outlined"
                                                            sx={{ borderRadius: '6px', fontWeight: 600 }}
                                                        />
                                                    </Box>
                                                    <Typography variant="h5" sx={{ fontWeight: 700, color: '#fff', mb: 1 }}>
                                                        {subject.subName}
                                                    </Typography>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, color: 'rgba(255, 255, 255, 0.65)' }}>
                                                        <AccessTimeIcon sx={{ fontSize: 18, color: 'primary.light' }} />
                                                        <Typography variant="body2">
                                                            <strong>{subject.sessions || 0}</strong> Lecture Sessions
                                                        </Typography>
                                                    </Box>
                                                    <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', my: 1.5 }} />
                                                    <Button
                                                        fullWidth
                                                        variant="contained"
                                                        size="small"
                                                        color="primary"
                                                        onClick={() => navigate(`/Admin/subjects/subject/${subject.sclassName?._id}/${subject._id}`)}
                                                        startIcon={<VisibilityIcon />}
                                                        sx={{ borderRadius: '8px' }}
                                                    >
                                                        View Curriculum Details
                                                    </Button>
                                                </CardContent>
                                                <CardActions sx={{ px: 3, pb: 2.5, pt: 0, justifyContent: 'flex-end' }}>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => deleteHandler(subject._id, "Subject")}
                                                        sx={{ color: '#ff5252' }}
                                                    >
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                </CardActions>
                                            </Card>
                                        </Grid>
                                    ))}
                                </Grid>
                            )}

                            {/* Table View */}
                            {viewMode === 'table' && (
                                <Paper sx={{ width: '100%', overflow: 'hidden', borderRadius: '18px' }}>
                                    <TableTemplate
                                        buttonHaver={SubjectsButtonHaver}
                                        columns={subjectColumns}
                                        rows={subjectRows}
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

export default ShowSubjects;