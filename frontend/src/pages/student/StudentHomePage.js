import React, { useEffect, useState } from 'react'
import { Container, Grid, Paper, Typography } from '@mui/material'
import { useDispatch, useSelector } from 'react-redux';
import { calculateOverallAttendancePercentage } from '../../components/attendanceCalculator';
import CustomPieChart from '../../components/CustomPieChart';
import { getUserDetails } from '../../redux/userRelated/userHandle';
import styled from 'styled-components';
import SeeNotice from '../../components/SeeNotice';
import CountUp from 'react-countup';
import { getSubjectList } from '../../redux/sclassRelated/sclassHandle';
import axios from 'axios';

const StudentHomePage = () => {
    const dispatch = useDispatch();

    const { userDetails, currentUser, loading, response } = useSelector((state) => state.user);
    const { subjectsList } = useSelector((state) => state.sclass);

    const [subjectAttendance, setSubjectAttendance] = useState([]);
    const [submittedAssignmentsCount, setSubmittedAssignmentsCount] = useState(0);
    const [quizzesTakenCount, setQuizzesTakenCount] = useState(0);
    const [labGroupName, setLabGroupName] = useState("Not Assigned");

    const classID = currentUser.sclassName?._id || currentUser.sclassName;
    const studentID = currentUser._id;

    useEffect(() => {
        dispatch(getUserDetails(studentID, "Student"));
        if (classID) {
            dispatch(getSubjectList(classID, "ClassSubjects"));
        }

        const fetchStudentRealTimeStats = async () => {
            if (studentID) {
                try {
                    const [resSub, resQ, resL] = await Promise.all([
                        axios.get(`${process.env.REACT_APP_BASE_URL}/StudentSubmissions/${studentID}`).catch(() => ({ data: [] })),
                        axios.get(`${process.env.REACT_APP_BASE_URL}/StudentQuizResults/${studentID}`).catch(() => ({ data: [] })),
                        axios.get(`${process.env.REACT_APP_BASE_URL}/StudentLabGroup/${studentID}`).catch(() => ({ data: null }))
                    ]);
                    setSubmittedAssignmentsCount(Array.isArray(resSub.data) ? resSub.data.length : 0);
                    setQuizzesTakenCount(Array.isArray(resQ.data) ? resQ.data.length : 0);
                    if (resL.data && resL.data.groupName) {
                        setLabGroupName(resL.data.groupName);
                    }
                } catch (e) {
                    console.error("Error fetching student stats:", e);
                }
            }
        };
        fetchStudentRealTimeStats();
    }, [dispatch, studentID, classID]);

    const numberOfSubjects = Array.isArray(subjectsList) ? subjectsList.length : 0;

    useEffect(() => {
        if (userDetails) {
            setSubjectAttendance(userDetails.attendance || []);
        }
    }, [userDetails]);

    const overallAttendancePercentage = calculateOverallAttendancePercentage(subjectAttendance);
    const overallAbsentPercentage = 100 - overallAttendancePercentage;

    const chartData = [
        { name: 'Present', value: overallAttendancePercentage },
        { name: 'Absent', value: overallAbsentPercentage }
    ];

    return (
        <>
            <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
                <Grid container spacing={3}>
                    <Grid item xs={12} sm={6} md={3}>
                        <StyledPaper>
                            <Title>Total Subjects</Title>
                            <Data start={0} end={numberOfSubjects} duration={2.5} />
                        </StyledPaper>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <StyledPaper>
                            <Title>Quizzes Taken</Title>
                            <Data start={0} end={quizzesTakenCount} duration={2.5} />
                        </StyledPaper>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <StyledPaper>
                            <Title>Assignments Submitted</Title>
                            <Data start={0} end={submittedAssignmentsCount} duration={2.5} />
                        </StyledPaper>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <StyledPaper>
                            <Title>My Lab Group</Title>
                            <Typography variant="h5" sx={{ fontWeight: 800, color: '#0066FF', mt: 1 }}>
                                {labGroupName}
                            </Typography>
                        </StyledPaper>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Paper sx={{ 
                            p: 3, 
                            display: 'flex', 
                            flexDirection: 'column',
                            alignItems: 'center',
                            background: '#0a0a0a',
                            borderRadius: '24px',
                            border: '1px solid rgba(255, 255, 255, 0.14)',
                            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6)'
                        }}>
                            <Typography variant="h6" sx={{ color: '#fff', mb: 2 }}>
                                Overall Attendance ({overallAttendancePercentage}%)
                            </Typography>
                            <ChartContainer>
                                {response ? (
                                    <Typography variant="body1">No Attendance Records</Typography>
                                ) : loading ? (
                                    <Typography variant="body1">Loading Attendance...</Typography>
                                ) : subjectAttendance && Array.isArray(subjectAttendance) && subjectAttendance.length > 0 ? (
                                    <CustomPieChart data={chartData} />
                                ) : (
                                    <Typography variant="body1">No Attendance Records Found</Typography>
                                )}
                            </ChartContainer>
                        </Paper>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Paper sx={{ 
                            p: 3, 
                            display: 'flex', 
                            flexDirection: 'column',
                            background: '#0a0a0a',
                            borderRadius: '24px',
                            border: '1px solid rgba(255, 255, 255, 0.14)',
                            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6)',
                            height: '100%'
                        }}>
                            <SeeNotice />
                        </Paper>
                    </Grid>
                </Grid>
            </Container>
        </>
    );
};

const ChartContainer = styled.div`
  padding: 2px;
  display: flex;
  flex-direction: column;
  height: 240px;
  justify-content: center;
  align-items: center;
  text-align: center;
`;

const StyledPaper = styled(Paper)`
  padding: 24px;
  display: flex;
  flex-direction: column;
  height: 220px;
  justify-content: space-between;
  align-items: center;
  text-align: center;
  background: #0a0a0a !important;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 24px !important;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.6) !important;
  transition: all 0.3s ease-in-out;
  cursor: pointer;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 12px 40px rgba(0, 102, 255, 0.25) !important;
    border-color: #0066FF;
    background: #111111 !important;
  }

  img {
    width: 64px;
    height: 64px;
    margin-bottom: 12px;
    filter: drop-shadow(0 4px 8px rgba(0,0,0,0.3));
  }
`;

const Title = styled.p`
  font-size: 1.1rem;
  font-weight: 500;
  color: #a0a0b0;
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 1px;
`;

const Data = styled(CountUp)`
  font-size: calc(2rem + 0.5vw);
  font-weight: 800;
  color: #0066FF;
`;



export default StudentHomePage