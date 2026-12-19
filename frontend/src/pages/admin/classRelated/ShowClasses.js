import React, { useEffect, useState } from 'react';
import {
    IconButton, Box, Menu, MenuItem, ListItemIcon, Tooltip,
    Typography, Paper, Button, TextField, InputAdornment, Grid, Card, CardContent,
    CardActions, Chip, ToggleButtonGroup, ToggleButton, CircularProgress, Divider
} from '@mui/material';
import DeleteIcon from "@mui/icons-material/Delete";
import SearchIcon from '@mui/icons-material/Search';
import ClassOutlinedIcon from '@mui/icons-material/ClassOutlined';
import PostAddIcon from '@mui/icons-material/PostAdd';
import PersonAddAlt1Icon from '@mui/icons-material/PersonAddAlt1';
import AddCardIcon from '@mui/icons-material/AddCard';
import ViewModuleIcon from '@mui/icons-material/ViewModule';
import ViewListIcon from '@mui/icons-material/ViewList';
import VisibilityIcon from '@mui/icons-material/Visibility';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import SchoolIcon from '@mui/icons-material/School';
import SpeedDialIcon from '@mui/material/SpeedDialIcon';

import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getAllSclasses } from '../../../redux/sclassRelated/sclassHandle';
import { BlueButton, GreenButton } from '../../../components/buttonStyles';
import TableTemplate from '../../../components/TableTemplate';
import SpeedDialTemplate from '../../../components/SpeedDialTemplate';
import Popup from '../../../components/Popup';

const ShowClasses = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { sclassesList, loading, error, getresponse } = useSelector((state) => state.sclass);
    const { currentUser } = useSelector((state) => state.user);
    const adminID = currentUser?._id;

    const [searchTerm, setSearchTerm] = useState('');
    const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'table'
    const [showPopup, setShowPopup] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (adminID) {
            dispatch(getAllSclasses(adminID, "Sclass"));
        }
    }, [adminID, dispatch]);

    const deleteHandler = (deleteID, address) => {
        setMessage("Class deletion is restricted in demo mode to protect school records.");
        setShowPopup(true);
    };

    // Filter classes by search query
    const filteredClasses = Array.isArray(sclassesList) ? sclassesList.filter(sclass => 
        sclass.sclassName?.toLowerCase().includes(searchTerm.toLowerCase())
    ) : [];

    // Table definitions
    const sclassColumns = [
        { id: 'name', label: 'Class / Section Name', minWidth: 200 },
        { id: 'code', label: 'Class ID', minWidth: 160 },
    ];

    const sclassRows = filteredClasses.map((sclass) => ({
        name: sclass.sclassName,
        code: sclass._id?.substring(sclass._id.length - 8).toUpperCase() || 'CLS',
        id: sclass._id,
    }));

    const SclassButtonHaver = ({ row }) => {
        return (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                <Tooltip title="View Class Details">
                    <Button
                        variant="outlined"
                        size="small"
                        color="primary"
                        startIcon={<VisibilityIcon />}
                        onClick={() => navigate("/Admin/classes/class/" + row.id)}
                        sx={{ borderRadius: '8px' }}
                    >
                        View
                    </Button>
                </Tooltip>
                <Tooltip title="Add Subject">
                    <IconButton size="small" onClick={() => navigate("/Admin/addsubject/" + row.id)} color="primary">
                        <PostAddIcon fontSize="small" />
                    </IconButton>
                </Tooltip>
                <Tooltip title="Add Student">
                    <IconButton size="small" onClick={() => navigate("/Admin/class/addstudents/" + row.id)} color="primary">
                        <PersonAddAlt1Icon fontSize="small" />
                    </IconButton>
                </Tooltip>
                <Tooltip title="Delete Class">
                    <IconButton size="small" onClick={() => deleteHandler(row.id, "Sclass")} sx={{ color: '#ff5252' }}>
                        <DeleteIcon fontSize="small" />
                    </IconButton>
                </Tooltip>
            </Box>
        );
    };

    const actions = [
        {
            icon: <AddCardIcon color="primary" />,
            name: 'Add New Class',
            action: () => navigate("/Admin/addclass")
        },
        {
            icon: <DeleteIcon color="error" />,
            name: 'Delete All Classes',
            action: () => deleteHandler(adminID, "Sclasses")
        },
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
                        <ClassOutlinedIcon sx={{ fontSize: 34, color: '#fff' }} />
                    </Box>
                    <Box>
                        <Typography variant="h4" sx={{ fontWeight: 700, color: '#fff', letterSpacing: '0.5px' }}>
                            Classes & Sections
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                            Organize academic cohorts, curriculum streams, and student rosters
                        </Typography>
                    </Box>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Chip
                        icon={<SchoolIcon color="primary" />}
                        label={`${filteredClasses.length} ${filteredClasses.length === 1 ? 'Class' : 'Classes'}`}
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
                        startIcon={<AddCardIcon />}
                        onClick={() => navigate("/Admin/addclass")}
                        sx={{
                            px: 3,
                            py: 1.2,
                            fontWeight: 700,
                            borderRadius: '12px',
                            backgroundColor: 'primary.main',
                        }}
                    >
                        Add Class
                    </Button>
                </Box>
            </Box>

            {/* Controls Bar: Search & View Toggle */}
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
                    placeholder="Search class by name..."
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
                    <Typography sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>Loading classes...</Typography>
                </Box>
            ) : (
                <>
                    {/* Empty State */}
                    {(!sclassesList || sclassesList.length === 0 || getresponse) ? (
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
                                background: 'rgba(0, 102, 255, 0.1)',
                                border: '2px dashed rgba(0, 102, 255, 0.4)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 24px auto'
                            }}>
                                <ClassOutlinedIcon sx={{ fontSize: 46, color: '#b085f5' }} />
                            </Box>
                            <Typography variant="h5" sx={{ fontWeight: 700, color: '#fff', mb: 1.5 }}>
                                No Classes Created Yet
                            </Typography>
                            <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.65)', mb: 4, lineHeight: 1.6 }}>
                                Classes allow you to group students, assign designated subject teachers, manage schedules, and coordinate lab divisions.
                            </Typography>
                            <Button
                                variant="contained"
                                startIcon={<AddCardIcon />}
                                onClick={() => navigate("/Admin/addclass")}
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
                                Create Your First Class
                            </Button>
                        </Paper>
                    ) : (
                        <>
                            {/* Grid Cards View */}
                            {viewMode === 'grid' && (
                                <Grid container spacing={3}>
                                    {filteredClasses.map((sclass) => (
                                        <Grid item xs={12} sm={6} md={4} key={sclass._id}>
                                            <Card sx={{
                                                borderRadius: '20px',
                                                background: 'rgba(30, 30, 46, 0.75)',
                                                backdropFilter: 'blur(16px)',
                                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                                transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                                                '&:hover': {
                                                    transform: 'translateY(-4px)',
                                                    boxShadow: '0 12px 30px rgba(0, 102, 255, 0.25)',
                                                    borderColor: 'rgba(0, 102, 255, 0.5)'
                                                }
                                            }}>
                                                <CardContent sx={{ p: 3 }}>
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                                                        <Box sx={{
                                                            width: 46,
                                                            height: 46,
                                                            borderRadius: '14px',
                                                            background: 'rgba(0, 102, 255, 0.12)',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            color: '#b085f5'
                                                        }}>
                                                            <ClassOutlinedIcon fontSize="medium" />
                                                        </Box>
                                                        <Chip
                                                            label="Active"
                                                            size="small"
                                                            color="success"
                                                            variant="outlined"
                                                            sx={{ borderRadius: '6px', fontWeight: 600 }}
                                                        />
                                                    </Box>
                                                    <Typography variant="h5" sx={{ fontWeight: 700, color: '#fff', mb: 0.5 }}>
                                                        {sclass.sclassName}
                                                    </Typography>
                                                    <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)', display: 'block', mb: 2 }}>
                                                        ID: #{sclass._id.substring(sclass._id.length - 8).toUpperCase()}
                                                    </Typography>
                                                    <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', my: 1.5 }} />
                                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                                        <Button
                                                            fullWidth
                                                            variant="contained"
                                                            size="small"
                                                            color="primary"
                                                            onClick={() => navigate("/Admin/classes/class/" + sclass._id)}
                                                            startIcon={<VisibilityIcon />}
                                                            sx={{ borderRadius: '8px' }}
                                                        >
                                                            View Class
                                                        </Button>
                                                    </Box>
                                                </CardContent>
                                                <CardActions sx={{ px: 3, pb: 2.5, pt: 0, justifyContent: 'space-between' }}>
                                                    <Button
                                                        size="small"
                                                        startIcon={<PostAddIcon />}
                                                        onClick={() => navigate("/Admin/addsubject/" + sclass._id)}
                                                        sx={{ color: 'primary.light', textTransform: 'none', fontWeight: 600 }}
                                                    >
                                                        + Subject
                                                    </Button>
                                                    <Button
                                                        size="small"
                                                        startIcon={<PersonAddAlt1Icon />}
                                                        onClick={() => navigate("/Admin/class/addstudents/" + sclass._id)}
                                                        sx={{ color: 'primary.light', textTransform: 'none', fontWeight: 600 }}
                                                    >
                                                        + Student
                                                    </Button>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => deleteHandler(sclass._id, "Sclass")}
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
                                        buttonHaver={SclassButtonHaver}
                                        columns={sclassColumns}
                                        rows={sclassRows}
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

export default ShowClasses;