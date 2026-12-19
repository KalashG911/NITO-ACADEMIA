import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    Switch,
    FormControlLabel,
    Divider,
    Grid,
    Avatar,
    Tab,
    Tabs,
    Chip,
    InputAdornment,
    IconButton,
    Alert
} from '@mui/material';
import SettingsIcon from '@mui/icons-material/Settings';
import SecurityIcon from '@mui/icons-material/Security';
import SchoolIcon from '@mui/icons-material/School';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import SaveIcon from '@mui/icons-material/Save';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import BackupIcon from '@mui/icons-material/Backup';
import Popup from '../../components/Popup';

const AdminSettings = () => {
    const { currentUser } = useSelector((state) => state.user);
    const [tabIndex, setTabIndex] = useState(0);

    // Profile & School Settings state
    const [name, setName] = useState(currentUser?.name || 'Admin');
    const [email, setEmail] = useState(currentUser?.email || 'admin@school.com');
    const [schoolName, setSchoolName] = useState(currentUser?.schoolName || 'Modern Academy');
    const [phone, setPhone] = useState('+1 (555) 234-5678');
    const [academicYear, setAcademicYear] = useState('2026 - 2027');
    const [address, setAddress] = useState('100 Campus Drive, Science & Tech Wing');

    // Security state
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrentPass, setShowCurrentPass] = useState(false);
    const [showNewPass, setShowNewPass] = useState(false);
    const [twoFactorAuth, setTwoFactorAuth] = useState(false);

    // Preferences state
    const [emailAlerts, setEmailAlerts] = useState(true);
    const [complainNotify, setComplainNotify] = useState(true);
    const [aiQuizGen, setAiQuizGen] = useState(true);
    const [aiAssignmentHelper, setAiAssignmentHelper] = useState(true);
    const [autoAttendanceThreshold, setAutoAttendanceThreshold] = useState('75');

    // Popup notification
    const [showPopup, setShowPopup] = useState(false);
    const [popupMessage, setPopupMessage] = useState('');

    const handleSaveProfile = (e) => {
        e.preventDefault();
        setPopupMessage('School & Profile settings updated successfully!');
        setShowPopup(true);
    };

    const handleSaveSecurity = (e) => {
        e.preventDefault();
        if (newPassword && newPassword !== confirmPassword) {
            setPopupMessage('Error: New password and confirm password do not match.');
            setShowPopup(true);
            return;
        }
        setPopupMessage('Security settings and password updated successfully!');
        setShowPopup(true);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
    };

    const handleSavePreferences = () => {
        setPopupMessage('System preferences & AI settings saved!');
        setShowPopup(true);
    };

    return (
        <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: '1200px', margin: '0 auto' }}>
            {/* Header Banner */}
            <Box sx={{
                mb: 4,
                p: 3,
                borderRadius: '20px',
                backgroundColor: 'background.paper',
                backdropFilter: 'blur(16px)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 2
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{
                        bgcolor: 'primary.main',
                        width: 56,
                        height: 56,
                        boxShadow: '0 0 20px rgba(0, 102, 255, 0.35)'
                    }}>
                        <SettingsIcon sx={{ fontSize: 32 }} />
                    </Avatar>
                    <Box>
                        <Typography variant="h4" sx={{ fontWeight: 700, color: '#fff' }}>
                            Admin Settings & Configuration
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                            Manage institutional profile, system security, preferences, and automated tools
                        </Typography>
                    </Box>
                </Box>
                <Chip 
                    label="Administrator Portal" 
                    color="primary" 
                    variant="outlined" 
                    sx={{ borderColor: 'rgba(255,255,255,0.3)', color: '#fff', fontWeight: 600 }}
                />
            </Box>

            {/* Navigation Tabs */}
            <Paper sx={{
                mb: 3,
                borderRadius: '16px',
                background: 'rgba(30, 30, 46, 0.6)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.08)'
            }}>
                <Tabs
                    value={tabIndex}
                    onChange={(e, val) => setTabIndex(val)}
                    variant="scrollable"
                    scrollButtons="auto"
                    textColor="inherit"
                    indicatorColor="primary"
                    sx={{
                        '& .MuiTab-root': {
                            color: 'rgba(255, 255, 255, 0.7)',
                            fontWeight: 600,
                            minHeight: 56,
                            '&.Mui-selected': {
                                color: 'primary.light'
                            }
                        }
                    }}
                >
                    <Tab icon={<SchoolIcon />} iconPosition="start" label="School & Profile" />
                    <Tab icon={<SecurityIcon />} iconPosition="start" label="Security & Access" />
                    <Tab icon={<NotificationsActiveIcon />} iconPosition="start" label="Preferences & Alerts" />
                    <Tab icon={<AutoAwesomeIcon />} iconPosition="start" label="AI & Automation" />
                    <Tab icon={<BackupIcon />} iconPosition="start" label="System & Data" />
                </Tabs>
            </Paper>

            {/* TAB 0: School & Profile */}
            {tabIndex === 0 && (
                <Paper component="form" onSubmit={handleSaveProfile} sx={{
                    p: 4,
                    borderRadius: '20px',
                    background: 'rgba(30, 30, 46, 0.75)',
                    backdropFilter: 'blur(16px)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.25)'
                }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, color: '#fff', display: 'flex', alignItems: 'center', gap: 1 }}>
                        <SchoolIcon color="primary" /> Institution & Administrator Details
                    </Typography>
                    <Grid container spacing={3}>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Administrator Name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                variant="outlined"
                                required
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Admin Email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                variant="outlined"
                                required
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Institution / College Name"
                                value={schoolName}
                                onChange={(e) => setSchoolName(e.target.value)}
                                variant="outlined"
                                required
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Official Phone Contact"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                variant="outlined"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Active Academic Term"
                                value={academicYear}
                                onChange={(e) => setAcademicYear(e.target.value)}
                                variant="outlined"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Campus Address"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                variant="outlined"
                            />
                        </Grid>
                    </Grid>
                    <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            startIcon={<SaveIcon />}
                            sx={{
                                px: 4,
                                py: 1.2,
                                fontWeight: 700,
                                backgroundColor: 'primary.main'
                            }}
                        >
                            Save Profile Changes
                        </Button>
                    </Box>
                </Paper>
            )}

            {/* TAB 1: Security & Password */}
            {tabIndex === 1 && (
                <Paper component="form" onSubmit={handleSaveSecurity} sx={{
                    p: 4,
                    borderRadius: '20px',
                    background: 'rgba(30, 30, 46, 0.75)',
                    backdropFilter: 'blur(16px)',
                    border: '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, color: '#fff', display: 'flex', alignItems: 'center', gap: 1 }}>
                        <SecurityIcon color="primary" /> Security & Password Management
                    </Typography>
                    <Grid container spacing={3}>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Current Password"
                                type={showCurrentPass ? 'text' : 'password'}
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                InputProps={{
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton onClick={() => setShowCurrentPass(!showCurrentPass)} edge="end">
                                                {showCurrentPass ? <VisibilityOff /> : <Visibility />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="New Password"
                                type={showNewPass ? 'text' : 'password'}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                InputProps={{
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton onClick={() => setShowNewPass(!showNewPass)} edge="end">
                                                {showNewPass ? <VisibilityOff /> : <Visibility />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Confirm New Password"
                                type={showNewPass ? 'text' : 'password'}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <Divider sx={{ my: 2 }} />
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={twoFactorAuth}
                                        onChange={(e) => setTwoFactorAuth(e.target.checked)}
                                        color="primary"
                                    />
                                }
                                label={
                                    <Box>
                                        <Typography sx={{ fontWeight: 600, color: '#fff' }}>Two-Factor Authentication (2FA)</Typography>
                                        <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                                            Enforce one-time verification codes during admin login
                                        </Typography>
                                    </Box>
                                }
                            />
                        </Grid>
                    </Grid>
                    <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            startIcon={<SaveIcon />}
                            sx={{
                                px: 4,
                                py: 1.2,
                                fontWeight: 700,
                                backgroundColor: 'primary.main'
                            }}
                        >
                            Update Password & Security
                        </Button>
                    </Box>
                </Paper>
            )}

            {/* TAB 2: Preferences & Alerts */}
            {tabIndex === 2 && (
                <Paper sx={{
                    p: 4,
                    borderRadius: '20px',
                    background: 'rgba(30, 30, 46, 0.75)',
                    backdropFilter: 'blur(16px)',
                    border: '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, color: '#fff', display: 'flex', alignItems: 'center', gap: 1 }}>
                        <NotificationsActiveIcon color="primary" /> Notification & System Preferences
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                        <FormControlLabel
                            control={<Switch checked={emailAlerts} onChange={(e) => setEmailAlerts(e.target.checked)} color="primary" />}
                            label={
                                <Box>
                                    <Typography sx={{ fontWeight: 600, color: '#fff' }}>Email Alert Notifications</Typography>
                                    <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)' }}>Send urgent school announcements directly to registered emails</Typography>
                                </Box>
                            }
                        />
                        <Divider />
                        <FormControlLabel
                            control={<Switch checked={complainNotify} onChange={(e) => setComplainNotify(e.target.checked)} color="primary" />}
                            label={
                                <Box>
                                    <Typography sx={{ fontWeight: 600, color: '#fff' }}>Grievance & Complain Alerts</Typography>
                                    <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)' }}>Instant notifications when a new student grievance is filed</Typography>
                                </Box>
                            }
                        />
                        <Divider />
                        <Box sx={{ maxWidth: '400px' }}>
                            <Typography sx={{ fontWeight: 600, color: '#fff', mb: 1 }}>Minimum Attendance Threshold Alert (%)</Typography>
                            <TextField
                                fullWidth
                                type="number"
                                value={autoAttendanceThreshold}
                                onChange={(e) => setAutoAttendanceThreshold(e.target.value)}
                                helperText="Flags students whose attendance drops below this threshold"
                            />
                        </Box>
                    </Box>
                    <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                            onClick={handleSavePreferences}
                            variant="contained"
                            color="primary"
                            startIcon={<SaveIcon />}
                            sx={{
                                px: 4,
                                py: 1.2,
                                fontWeight: 700,
                                backgroundColor: 'primary.main'
                            }}
                        >
                            Save Preferences
                        </Button>
                    </Box>
                </Paper>
            )}

            {/* TAB 3: AI & Automation */}
            {tabIndex === 3 && (
                <Paper sx={{
                    p: 4,
                    borderRadius: '20px',
                    background: 'rgba(30, 30, 46, 0.75)',
                    backdropFilter: 'blur(16px)',
                    border: '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, color: '#fff', display: 'flex', alignItems: 'center', gap: 1 }}>
                        <AutoAwesomeIcon sx={{ color: 'primary.light' }} /> Gemini AI & Smart Features
                    </Typography>
                    <Alert severity="info" sx={{ mb: 3, background: 'rgba(0, 242, 254, 0.1)', color: '#fff', border: '1px solid rgba(0, 242, 254, 0.2)' }}>
                        Powered by Google Gemini AI to help teachers generate quizzes, grade assignments, and structure syllabus automatically.
                    </Alert>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                        <FormControlLabel
                            control={<Switch checked={aiQuizGen} onChange={(e) => setAiQuizGen(e.target.checked)} color="primary" />}
                            label={
                                <Box>
                                    <Typography sx={{ fontWeight: 600, color: '#fff' }}>AI Automatic Quiz Generation</Typography>
                                    <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)' }}>Allow teachers to generate multi-question quizzes with explanations in seconds</Typography>
                                </Box>
                            }
                        />
                        <Divider />
                        <FormControlLabel
                            control={<Switch checked={aiAssignmentHelper} onChange={(e) => setAiAssignmentHelper(e.target.checked)} color="primary" />}
                            label={
                                <Box>
                                    <Typography sx={{ fontWeight: 600, color: '#fff' }}>Smart Assignment Feedback</Typography>
                                    <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)' }}>Provide AI-assisted suggestions for grading student submissions</Typography>
                                </Box>
                            }
                        />
                    </Box>
                    <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                            onClick={handleSavePreferences}
                            variant="contained"
                            color="primary"
                            startIcon={<SaveIcon />}
                            sx={{
                                px: 4,
                                py: 1.2,
                                fontWeight: 700,
                                backgroundColor: 'primary.main'
                            }}
                        >
                            Save AI Configuration
                        </Button>
                    </Box>
                </Paper>
            )}

            {/* TAB 4: System & Data */}
            {tabIndex === 4 && (
                <Paper sx={{
                    p: 4,
                    borderRadius: '20px',
                    background: 'rgba(30, 30, 46, 0.75)',
                    backdropFilter: 'blur(16px)',
                    border: '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, color: '#fff', display: 'flex', alignItems: 'center', gap: 1 }}>
                        <BackupIcon color="primary" /> System Health & Backups
                    </Typography>
                    <Grid container spacing={3} sx={{ mb: 4 }}>
                        <Grid item xs={12} sm={4}>
                            <Box sx={{ p: 2.5, borderRadius: '16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)' }}>Database Engine</Typography>
                                <Typography variant="h6" sx={{ color: 'primary.light', fontWeight: 700 }}>MongoDB Community</Typography>
                                <Chip label="Operational" color="success" size="small" sx={{ mt: 1 }} />
                            </Box>
                        </Grid>
                        <Grid item xs={12} sm={4}>
                            <Box sx={{ p: 2.5, borderRadius: '16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)' }}>Backend API</Typography>
                                <Typography variant="h6" sx={{ color: '#fff', fontWeight: 700 }}>Port 5000 (Express)</Typography>
                                <Chip label="Connected" color="success" size="small" sx={{ mt: 1 }} />
                            </Box>
                        </Grid>
                        <Grid item xs={12} sm={4}>
                            <Box sx={{ p: 2.5, borderRadius: '16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)' }}>Video Conferencing</Typography>
                                <Typography variant="h6" sx={{ color: '#fff', fontWeight: 700 }}>ZegoCloud Engine</Typography>
                                <Chip label="Ready" color="info" size="small" sx={{ mt: 1 }} />
                            </Box>
                        </Grid>
                    </Grid>
                    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                        <Button
                            variant="outlined"
                            color="primary"
                            onClick={() => {
                                setPopupMessage('System report and metrics export initiated.');
                                setShowPopup(true);
                            }}
                            sx={{ borderRadius: '10px' }}
                        >
                            Export System Diagnostics
                        </Button>
                        <Button
                            variant="outlined"
                            color="secondary"
                            onClick={() => {
                                setPopupMessage('Database snapshot backup queued successfully.');
                                setShowPopup(true);
                            }}
                            sx={{ borderRadius: '10px' }}
                        >
                            Create Database Backup
                        </Button>
                    </Box>
                </Paper>
            )}

            <Popup message={popupMessage} setShowPopup={setShowPopup} showPopup={showPopup} />
        </Box>
    );
};

export default AdminSettings;
