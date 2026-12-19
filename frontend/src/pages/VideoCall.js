import React, { useEffect, useRef } from 'react';
import { ZegoUIKitPrebuilt } from '@zegocloud/zego-uikit-prebuilt';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Box, Typography, Button } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

export default function VideoCall() {
  const { roomID } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useSelector(state => state.user);
  const containerRef = useRef(null);
  const zpRef = useRef(null);

  useEffect(() => {
    // 1. Check for environment variables
    const rawAppID = process.env.REACT_APP_ZEGO_APP_ID;
    const appID = rawAppID ? parseInt(rawAppID.toString().trim(), 10) : null;
    const serverSecret = process.env.REACT_APP_ZEGO_SERVER_SECRET ? process.env.REACT_APP_ZEGO_SERVER_SECRET.trim() : "";

    if (!appID || !serverSecret || !containerRef.current) {
      return;
    }

    try {
      const userID = currentUser?._id 
        ? String(currentUser._id) 
        : `guest_${Math.floor(Math.random() * 100000)}`;
      const userName = currentUser?.name || 'Class Participant';

      // Generate Kit Token for test
      const kitToken = ZegoUIKitPrebuilt.generateKitTokenForTest(
        appID,
        serverSecret,
        roomID || 'general-classroom',
        userID,
        userName
      );

      // Create instance object from Kit Token.
      const zp = ZegoUIKitPrebuilt.create(kitToken);
      zpRef.current = zp;

      // Start the call
      zp.joinRoom({
        container: containerRef.current,
        sharedLinks: [
          {
            name: 'Share Room Link',
            url: `${window.location.origin}${window.location.pathname}?roomID=${roomID}`,
          },
        ],
        scenario: {
          mode: ZegoUIKitPrebuilt.GroupCall, // Group Video Conference
        },
        showScreenSharingButton: true,
        showUserList: true,
        showPreJoinView: true,
        showRoomTimer: true,
        showTextChat: true,
        turnOnMicrophoneWhenJoining: true,
        turnOnCameraWhenJoining: true,
        showMyCameraToggleButton: true,
        showMyMicrophoneToggleButton: true,
        showAudioVideoSettingsButton: true,
        onLeaveRoom: () => {
          navigate(-1);
        },
      });
    } catch (error) {
      console.error("ZegoCloud VideoCall Error:", error);
    }

    return () => {
      if (zpRef.current) {
        try {
          zpRef.current.destroy();
        } catch (e) {
          // Ignore cleanup errors
        }
        zpRef.current = null;
      }
    };
  }, [roomID, currentUser, navigate]);

  const rawAppID = process.env.REACT_APP_ZEGO_APP_ID;
  const appID = rawAppID ? parseInt(rawAppID.toString().trim(), 10) : null;
  const serverSecret = process.env.REACT_APP_ZEGO_SERVER_SECRET?.trim();

  if (!appID || !serverSecret) {
    return (
      <Box sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: '#000000',
        color: '#FFFFFF',
        p: 3,
        textAlign: 'center'
      }}>
        <Typography variant="h4" sx={{ color: '#ff5252', fontWeight: 700, mb: 2 }}>
          Video Call Credentials Missing
        </Typography>
        <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)', maxWidth: 500, mb: 4 }}>
          Please verify that REACT_APP_ZEGO_APP_ID and REACT_APP_ZEGO_SERVER_SECRET are configured in frontend/.env.
        </Typography>
        <Button
          variant="contained"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(-1)}
          sx={{ background: '#0066FF', borderRadius: '10px', px: 3 }}
        >
          Go Back
        </Button>
      </Box>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{
        width: '100vw',
        height: '100vh',
        background: '#000000',
        overflow: 'hidden'
      }}
    />
  );
}
