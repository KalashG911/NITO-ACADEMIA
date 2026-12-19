import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
    Box, Paper, Typography, Button, CircularProgress, 
    Grid, Card, CardContent, Avatar, Chip
} from '@mui/material';
import GroupIcon from '@mui/icons-material/Group';
import VideoCallIcon from '@mui/icons-material/VideoCall';
import PersonIcon from '@mui/icons-material/Person';
import axios from 'axios';

const StudentLabGroup = () => {
    const { currentUser } = useSelector((state) => state.user);
    const studentID = currentUser?._id;
    const navigate = useNavigate();

    const [labGroup, setLabGroup] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStudentLabGroup();
    }, [studentID]);

    const fetchStudentLabGroup = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${process.env.REACT_APP_BASE_URL}/StudentLabGroup/${studentID}`);
            setLabGroup(res.data);
        } catch (error) {
            console.error("Error fetching lab group:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleJoinGroupCall = () => {
        if (labGroup) {
            navigate(`/Student/video-call/LabGroup-${labGroup._id}`);
        }
    };

    if (loading) {
        return (
            <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}>
                <CircularProgress />
            </Box>
        );
    }

    if (!labGroup) {
        return (
            <Box sx={{ p: 4 }}>
                <Typography variant="h4" gutterBottom>My Lab Group</Typography>
                <Paper sx={{ p: 4, textAlign: 'center', backgroundColor: 'rgba(30, 30, 46, 0.7)', backdropFilter: 'blur(10px)', color: '#fff', borderRadius: 4 }}>
                    <GroupIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="h5" gutterBottom>
                        You have not been assigned to a Lab Group yet.
                    </Typography>
                    <Typography variant="body1" color="rgba(255, 255, 255, 0.7)">
                        Please contact your teacher or administrator to assign you to a lab group.
                    </Typography>
                </Paper>
            </Box>
        );
    }

    return (
        <Box sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4">
                    My Lab Group:                     <span style={{ color: '#3385FF' }}>{labGroup.groupName}</span>
                </Typography>
                <Button 
                    variant="contained" 
                    color="primary"
                    startIcon={<VideoCallIcon />}
                    onClick={handleJoinGroupCall}
                    sx={{
                        fontWeight: 'bold',
                        px: 3,
                        py: 1
                    }}
                >
                    Start Group Video Call
                </Button>
            </Box>

            <Paper sx={{ p: 3, mb: 4, backgroundColor: 'rgba(30, 30, 46, 0.7)', backdropFilter: 'blur(10px)', color: '#fff', borderRadius: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <GroupIcon color="primary" sx={{ fontSize: 32 }} />
                    <Typography variant="h6">
                        Group Members ({labGroup.students?.length || 0})
                    </Typography>
                </Box>
                <Typography variant="body2" color="rgba(255,255,255,0.7)" sx={{ mb: 3 }}>
                    Collaborate with your teammates on practical projects, assignments, and group study sessions.
                </Typography>

                <Grid container spacing={3}>
                    {labGroup.students && labGroup.students.map((member) => {
                        const isCurrent = member._id === studentID;
                        return (
                            <Grid item xs={12} sm={6} md={4} key={member._id}>
                                <Card sx={{ 
                                    backgroundColor: isCurrent ? 'rgba(0, 102, 255, 0.12)' : 'rgba(255, 255, 255, 0.05)',
                                    border: isCurrent ? '2px solid #0066FF' : '1px solid rgba(255, 255, 255, 0.1)',
                                    borderRadius: 3,
                                    color: '#fff'
                                }}>
                                    <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                                            {member.name ? member.name.charAt(0).toUpperCase() : <PersonIcon />}
                                        </Avatar>
                                        <Box sx={{ flexGrow: 1 }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Typography variant="subtitle1" fontWeight="bold">
                                                    {member.name}
                                                </Typography>
                                                {isCurrent && (
                                                    <Chip label="You" size="small" color="primary" sx={{ height: 20, fontSize: '0.7rem' }} />
                                                )}
                                            </Box>
                                            <Typography variant="body2" color="rgba(255, 255, 255, 0.6)">
                                                Roll No: {member.rollNum}
                                            </Typography>
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>
                        );
                    })}
                </Grid>
            </Paper>
        </Box>
    );
};

export default StudentLabGroup;
