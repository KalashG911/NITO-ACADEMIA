import { Container, Grid, Paper } from '@mui/material'
import SeeNotice from '../../components/SeeNotice';
import CountUp from 'react-countup';
import styled from 'styled-components';
import { getClassStudents, getSubjectDetails } from '../../redux/sclassRelated/sclassHandle';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import axios from 'axios';

const TeacherHomePage = () => {
    const dispatch = useDispatch();

    const { currentUser } = useSelector((state) => state.user);
    const { subjectDetails, sclassStudents } = useSelector((state) => state.sclass);

    const classID = currentUser.teachSclass?._id;
    const subjectID = currentUser.teachSubject?._id;

    const [assignmentsCount, setAssignmentsCount] = useState(0);
    const [quizzesCount, setQuizzesCount] = useState(0);

    useEffect(() => {
        dispatch(getSubjectDetails(subjectID, "Subject"));
        dispatch(getClassStudents(classID));

        const fetchExtraData = async () => {
            if (classID) {
                try {
                    const [resA, resQ] = await Promise.all([
                        axios.get(`${process.env.REACT_APP_BASE_URL}/AssignmentsClass/${classID}`).catch(() => ({ data: [] })),
                        axios.get(`${process.env.REACT_APP_BASE_URL}/QuizzesClass/${classID}`).catch(() => ({ data: [] }))
                    ]);
                    setAssignmentsCount(Array.isArray(resA.data) ? resA.data.length : 0);
                    setQuizzesCount(Array.isArray(resQ.data) ? resQ.data.length : 0);
                } catch (e) {
                    console.error("Error fetching extra teacher stats:", e);
                }
            }
        };
        fetchExtraData();
    }, [dispatch, subjectID, classID]);

    const numberOfStudents = Array.isArray(sclassStudents) ? sclassStudents.length : 0;
    const numberOfSessions = subjectDetails && subjectDetails.sessions ? subjectDetails.sessions : 0;

    return (
        <>
            <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
                <Grid container spacing={3}>
                    <Grid item xs={12} sm={6} md={3}>
                        <StyledPaper>
                            <Title>Class Students</Title>
                            <Data start={0} end={numberOfStudents} duration={2.5} />
                        </StyledPaper>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <StyledPaper>
                            <Title>Total Lessons</Title>
                            <Data start={0} end={numberOfSessions} duration={2.5} />
                        </StyledPaper>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <StyledPaper>
                            <Title>Assignments</Title>
                            <Data start={0} end={assignmentsCount} duration={2.5} />
                        </StyledPaper>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <StyledPaper>
                            <Title>Class Quizzes</Title>
                            <Data start={0} end={quizzesCount} duration={2.5} />
                        </StyledPaper>
                    </Grid>
                    <Grid item xs={12} md={12} lg={12}>
                        <Paper sx={{ 
                            p: 3, 
                            display: 'flex', 
                            flexDirection: 'column',
                            background: '#0a0a0a',
                            borderRadius: '24px',
                            border: '1px solid rgba(255, 255, 255, 0.14)',
                            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6)'
                        }}>
                            <SeeNotice />
                        </Paper>
                    </Grid>
                </Grid>
            </Container>
        </>
    );
};

const StyledPaper = styled(Paper)`
  padding: 24px;
  display: flex;
  flex-direction: column;
  height: 220px;
  justify-content: center;
  align-items: center;
  gap: 16px;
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

export default TeacherHomePage