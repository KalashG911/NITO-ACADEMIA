import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
    Box, Button, TextField, Typography, Container, Paper,
    Divider, Chip, MenuItem, Select, FormControl, InputLabel
} from '@mui/material';
import VideoCallIcon from '@mui/icons-material/VideoCall';
import GroupsIcon from '@mui/icons-material/Groups';
import MeetingRoomIcon from '@mui/icons-material/MeetingRoom';
import axios from 'axios';

const JoinCall = ({ role }) => {
    const [roomID, setRoomID] = useState('');
    const [adminClasses, setAdminClasses] = useState([]);
    const [selectedAdminClass, setSelectedAdminClass] = useState('');
    const navigate = useNavigate();
    const { currentUser } = useSelector((state) => state.user);

    const classObj = role === "Teacher" ? currentUser?.teachSclass : currentUser?.sclassName;
    const classID = classObj?._id || (typeof classObj === 'string' ? classObj : null);
    const className = classObj?.sclassName || "Class";
    const labGroup = currentUser?.labGroup;

    useEffect(() => {
        if (role === "Admin" && currentUser?._id) {
            axios.get(`${process.env.REACT_APP_BASE_URL}/SclassList/${currentUser._id}`)
                .then(res => {
                    if (Array.isArray(res.data)) {
                        setAdminClasses(res.data);
                    }
                })
                .catch(() => {});
        }
    }, [role, currentUser]);

    const handleJoin = (targetRoom) => {
        const room = targetRoom || roomID;
        if (room && room.trim()) {
            navigate(`/${role}/video-call/${room.trim()}`);
        }
    };

    return (
        <Container component="main" maxWidth="sm">
            <Paper 
                elevation={3} 
                sx={{ 
                    padding: 4, 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center', 
                    marginTop: 6,
                    backgroundColor: 'background.paper',
                    backdropFilter: 'blur(16px)',
                    color: '#fff',
                    borderRadius: 4,
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.35)'
                }}
            >
                <Box sx={{
                    width: 70,
                    height: 70,
                    borderRadius: '20px',
                    backgroundColor: 'primary.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 2,
                    boxShadow: '0 4px 20px rgba(0, 102, 255, 0.4)'
                }}>
                    <VideoCallIcon sx={{ fontSize: 44, color: '#FFFFFF' }} />
                </Box>
                <Typography component="h1" variant="h5" sx={{ mb: 1, fontWeight: 'bold' }}>
                    Virtual Classroom & Video Calling
                </Typography>
                <Typography variant="body2" color="rgba(255, 255, 255, 0.7)" sx={{ mb: 3, textAlign: 'center' }}>
                    Connect in real-time with high-definition video, audio, and interactive screen sharing.
                </Typography>

                {/* Quick Join Presets for Teacher & Student */}
                {classID && (
                    <Box sx={{ width: '100%', mb: 3, p: 2.5, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: 3, border: '1px solid rgba(255,255,255,0.08)' }}>
                        <Typography variant="subtitle2" sx={{ mb: 1.5, color: 'primary.light', fontWeight: 600 }}>
                            One-Click Live Classrooms:
                        </Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                            <Button
                                fullWidth
                                variant="contained"
                                startIcon={<GroupsIcon />}
                                sx={{
                                    py: 1.2,
                                    borderRadius: '10px'
                                }}
                                onClick={() => handleJoin(`Class-${classID}`)}
                            >
                                {role === "Teacher" ? `Start Live Class (${className})` : `Join Live Class (${className})`}
                            </Button>

                            {labGroup && (
                                <Button
                                    fullWidth
                                    variant="outlined"
                                    color="secondary"
                                    startIcon={<MeetingRoomIcon />}
                                    sx={{ borderRadius: '10px', py: 1.2 }}
                                    onClick={() => handleJoin(`LabGroup-${labGroup._id || labGroup}`)}
                                >
                                    Join Lab Group Room ({labGroup.groupName || 'My Group'})
                                </Button>
                            )}
                        </Box>
                    </Box>
                )}

                {/* Quick Join Presets for Admin */}
                {role === "Admin" && (
                    <Box sx={{ width: '100%', mb: 3, p: 2.5, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: 3, border: '1px solid rgba(255,255,255,0.08)' }}>
                        <Typography variant="subtitle2" sx={{ mb: 1.5, color: 'primary.light', fontWeight: 600 }}>
                            Administrator Live Sessions:
                        </Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                            <Button
                                fullWidth
                                variant="contained"
                                startIcon={<GroupsIcon />}
                                sx={{
                                    py: 1.2,
                                    borderRadius: '10px'
                                }}
                                onClick={() => handleJoin(`Faculty-Meeting-${currentUser?._id || 'general'}`)}
                            >
                                Start All-Faculty Staff Meeting
                            </Button>

                            {adminClasses.length > 0 && (
                                <Box sx={{ mt: 1 }}>
                                    <FormControl fullWidth size="small" sx={{ mb: 1.5 }}>
                                        <InputLabel sx={{ color: 'rgba(255,255,255,0.7)' }}>Supervise Class Session</InputLabel>
                                        <Select
                                            value={selectedAdminClass}
                                            label="Supervise Class Session"
                                            onChange={(e) => setSelectedAdminClass(e.target.value)}
                                            sx={{ borderRadius: '10px' }}
                                        >
                                            {adminClasses.map(c => (
                                                <MenuItem key={c._id} value={c._id}>{c.sclassName}</MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                    {selectedAdminClass && (
                                        <Button
                                            fullWidth
                                            variant="outlined"
                                            color="info"
                                            sx={{ borderRadius: '10px' }}
                                            onClick={() => handleJoin(`Class-${selectedAdminClass}`)}
                                        >
                                            Join Selected Class Room
                                        </Button>
                                    )}
                                </Box>
                            )}
                        </Box>
                    </Box>
                )}

                <Divider sx={{ width: '100%', my: 1, borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                    <Chip label="OR ENTER CUSTOM ROOM CODE" size="small" sx={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                </Divider>

                <Box component="form" noValidate sx={{ mt: 2, width: '100%' }}>
                    <TextField
                        margin="normal"
                        required
                        fullWidth
                        id="roomID"
                        label="Custom Room ID / Code"
                        name="roomID"
                        value={roomID}
                        onChange={(e) => setRoomID(e.target.value)}
                        placeholder="e.g. physics-lecture-1"
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                borderRadius: '12px'
                            }
                        }}
                    />
                    <Button
                        type="button"
                        fullWidth
                        variant="contained"
                        sx={{ 
                            mt: 2, 
                            mb: 1,
                            fontWeight: 'bold',
                            py: 1.3,
                            borderRadius: '12px'
                        }}
                        onClick={() => handleJoin()}
                    >
                        Join Video Meeting
                    </Button>
                </Box>
            </Paper>
        </Container>
    );
};

export default JoinCall;
