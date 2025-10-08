import express from 'express';
import Contest from '../models/Contest.js';

const router = express.Router();

// Get all active contests
router.get('/active', async (req, res) => {
  try {
    let contests = [];

    try {
      // Use MongoDB
      const now = new Date();
      contests = await Contest.find({
        status: { $in: ['upcoming', 'active'] },
        isPublic: true
      }).select('-participants.answers').sort({ startTime: 1 });

      // Update status for each contest
      for (let contest of contests) {
        await contest.updateStatus();
      }
    } catch (dbError) {
      contests = [];
    }

    // If no active contests, return mock data for demo
    if (!contests || contests.length === 0) {
      contests = [
        {
          _id: 'mock1',
          title: "Math Marathon",
          description: "Test your mathematical skills in this intensive quiz challenge",
          participants: [],
          startTime: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
          endTime: new Date(Date.now() + 4.5 * 60 * 60 * 1000), // 4.5 hours from now
          difficulty: "Medium",
          subject: "Mathematics",
          status: "upcoming",
          contestCode: "MATH123",
          creatorName: "Study Genie",
          isPublic: true
        },
        {
          _id: 'mock2',
          title: "Science Showdown",
          description: "Battle it out with physics, chemistry, and biology questions",
          participants: [],
          startTime: new Date(Date.now() + 1 * 60 * 60 * 1000), // 1 hour from now
          endTime: new Date(Date.now() + 2.5 * 60 * 60 * 1000), // 2.5 hours from now
          difficulty: "Hard",
          subject: "Science",
          status: "upcoming",
          contestCode: "SCI456",
          creatorName: "Study Genie",
          isPublic: true
        }
      ];
    }

    res.json(contests);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch contests' });
  }
});

// Create a new contest
router.post('/create', async (req, res) => {
  try {
    const {
      title,
      description,
      creatorId,
      creatorName,
      subject,
      difficulty,
      questions,
      duration,
      startTime,
      maxParticipants,
      isPublic
    } = req.body;

    // Validate required fields
    if (!title || !description || !creatorId || !creatorName || !subject || !questions || !duration || !startTime) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Validate questions format
    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ error: 'At least one question is required' });
    }

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.question || !q.options || q.options.length !== 4 || typeof q.correctAnswer !== 'number') {
        return res.status(400).json({ error: `Invalid question format at index ${i}` });
      }
    }

    const start = new Date(startTime);
    const end = new Date(start.getTime() + duration * 60000); // duration in minutes

    const contest = new Contest({
      title,
      description,
      creatorId,
      creatorName,
      subject,
      difficulty: difficulty || 'Medium',
      questions: questions.map((q, index) => ({
        id: index + 1,
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        points: q.points || 10,
        timeLimit: q.timeLimit || 30
      })),
      duration,
      startTime: start,
      endTime: end,
      maxParticipants: maxParticipants || 100,
      isPublic: isPublic !== false
    });

    await contest.save();
    res.status(201).json({
      message: 'Contest created successfully',
      contestId: contest._id,
      contestCode: contest.contestCode
    });
  } catch (error) {

    res.status(500).json({ error: 'Failed to create contest' });
  }
});

// Join a contest by code
router.post('/join', async (req, res) => {
  try {
    const { contestCode, userId, username } = req.body;

    if (!contestCode || !userId || !username) {
      return res.status(400).json({ error: 'Contest code, user ID, and username are required' });
    }

    const contest = await Contest.findOne({ contestCode: contestCode.toUpperCase() });
    if (!contest) {
      return res.status(404).json({ error: 'Contest not found' });
    }

    // Update contest status
    await contest.updateStatus();

    if (contest.status === 'completed') {
      return res.status(400).json({ error: 'Contest has already ended' });
    }

    // Check if user already joined
    const existingParticipant = contest.participants.find(p => p.userId === userId);
    if (existingParticipant) {
      return res.status(400).json({ error: 'You have already joined this contest' });
    }

    // Check participant limit
    if (contest.participants.length >= contest.maxParticipants) {
      return res.status(400).json({ error: 'Contest is full' });
    }

    // Add participant
    contest.participants.push({
      userId,
      username,
      score: 0,
      answers: [],
      joinedAt: new Date(),
      isCompleted: false
    });

    await contest.save();

    res.json({
      message: 'Successfully joined contest',
      contest: {
        id: contest._id,
        title: contest.title,
        description: contest.description,
        startTime: contest.startTime,
        endTime: contest.endTime,
        status: contest.status,
        totalQuestions: contest.questions.length
      }
    });
  } catch (error) {

    res.status(500).json({ error: 'Failed to join contest' });
  }
});

// Get contest details by ID
router.get('/:contestId', async (req, res) => {
  try {
    const contest = await Contest.findById(req.params.contestId).select('-participants.answers');
    if (!contest) {
      return res.status(404).json({ error: 'Contest not found' });
    }

    await contest.updateStatus();
    res.json(contest);
  } catch (error) {

    res.status(500).json({ error: 'Failed to fetch contest' });
  }
});

// Get contest questions (only for participants)
router.get('/:contestId/questions', async (req, res) => {
  try {
    const { userId } = req.query;
    
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    const contest = await Contest.findById(req.params.contestId);
    if (!contest) {
      return res.status(404).json({ error: 'Contest not found' });
    }

    // Check if user is a participant
    const participant = contest.participants.find(p => p.userId === userId);
    if (!participant) {
      return res.status(403).json({ error: 'You must join the contest to view questions' });
    }

    await contest.updateStatus();

    if (contest.status !== 'active') {
      return res.status(400).json({ error: 'Contest is not currently active' });
    }

    // Return questions without correct answers
    const questions = contest.questions.map(q => ({
      id: q.id,
      question: q.question,
      options: q.options,
      points: q.points,
      timeLimit: q.timeLimit
    }));

    res.json({
      questions,
      duration: contest.duration,
      startTime: contest.startTime,
      endTime: contest.endTime
    });
  } catch (error) {

    res.status(500).json({ error: 'Failed to fetch questions' });
  }
});

// Submit answers for a contest
router.post('/:contestId/submit', async (req, res) => {
  try {
    const { userId, answers } = req.body;
    
    if (!userId || !answers || !Array.isArray(answers)) {
      return res.status(400).json({ error: 'User ID and answers array are required' });
    }

    const contest = await Contest.findById(req.params.contestId);
    if (!contest) {
      return res.status(404).json({ error: 'Contest not found' });
    }

    const participantIndex = contest.participants.findIndex(p => p.userId === userId);
    if (participantIndex === -1) {
      return res.status(403).json({ error: 'You must join the contest first' });
    }

    if (contest.participants[participantIndex].isCompleted) {
      return res.status(400).json({ error: 'You have already submitted answers for this contest' });
    }

    await contest.updateStatus();

    if (contest.status !== 'active') {
      return res.status(400).json({ error: 'Contest is not currently active' });
    }

    // Calculate score
    let totalScore = 0;
    const processedAnswers = [];

    for (const answer of answers) {
      const question = contest.questions.find(q => q.id === answer.questionId);
      if (question) {
        const isCorrect = question.correctAnswer === answer.selectedAnswer;
        if (isCorrect) {
          totalScore += question.points;
        }
        
        processedAnswers.push({
          questionId: answer.questionId,
          selectedAnswer: answer.selectedAnswer,
          isCorrect,
          timeSpent: answer.timeSpent || 0,
          timestamp: new Date()
        });
      }
    }

    // Update participant
    contest.participants[participantIndex].score = totalScore;
    contest.participants[participantIndex].answers = processedAnswers;
    contest.participants[participantIndex].completedAt = new Date();
    contest.participants[participantIndex].isCompleted = true;

    await contest.save();

    res.json({
      message: 'Answers submitted successfully',
      score: totalScore,
      totalQuestions: contest.questions.length,
      correctAnswers: processedAnswers.filter(a => a.isCorrect).length
    });
  } catch (error) {

    res.status(500).json({ error: 'Failed to submit answers' });
  }
});

// Get contest leaderboard
router.get('/:contestId/leaderboard', async (req, res) => {
  try {
    const contest = await Contest.findById(req.params.contestId);
    if (!contest) {
      return res.status(404).json({ error: 'Contest not found' });
    }

    const leaderboard = contest.getLeaderboard();
    res.json(leaderboard);
  } catch (error) {

    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

// Get global leaderboard (top performers across all contests)
router.get('/global/leaderboard', async (req, res) => {
  try {
    let contests;
    
    try {
      contests = await Contest.find({ status: 'completed' });
    } catch (dbError) {
      // Fallback to mock data if database query fails
      contests = [];
    }
    
    // If no completed contests, return mock leaderboard for demo
    if (!contests || contests.length === 0) {
      const mockLeaderboard = [
        { rank: 1, userId: 'user1', username: "Vaibhav Chaudhari", totalScore: 2450, contestsParticipated: 8, wins: 3, badge: "🏆" },
        { rank: 2, userId: 'user2', username: "Soham Chaudhari", totalScore: 2380, contestsParticipated: 7, wins: 2, badge: "🥈" },
        { rank: 3, userId: 'user3', username: "Bhavesh Patil", totalScore: 2210, contestsParticipated: 6, wins: 1, badge: "🥉" },
        { rank: 4, userId: 'user4', username: "Aashish Ingale", totalScore: 1890, contestsParticipated: 5, wins: 1, badge: "" },
        { rank: 5, userId: 'user5', username: "Himanshu Chaudhari", totalScore: 1750, contestsParticipated: 4, wins: 0, badge: "" }
      ];
      return res.json(mockLeaderboard);
    }

    const userScores = {};

    // Aggregate scores across all contests
    contests.forEach(contest => {
      if (contest.participants && Array.isArray(contest.participants)) {
        contest.participants.forEach(participant => {
          if (participant.isCompleted) {
            if (!userScores[participant.userId]) {
              userScores[participant.userId] = {
                userId: participant.userId,
                username: participant.username,
                totalScore: 0,
                contestsParticipated: 0,
                wins: 0
              };
            }
            userScores[participant.userId].totalScore += participant.score || 0;
            userScores[participant.userId].contestsParticipated += 1;
          }
        });

        // Count wins (first place in each contest)
        try {
          if (typeof contest.getLeaderboard === 'function') {
            const leaderboard = contest.getLeaderboard();
            if (leaderboard && leaderboard.length > 0) {
              const winner = leaderboard[0];
              if (userScores[winner.userId]) {
                userScores[winner.userId].wins += 1;
              }
            }
          } else {
            // Fallback: find winner by highest score
            const sortedParticipants = contest.participants
              .filter(p => p.isCompleted)
              .sort((a, b) => (b.score || 0) - (a.score || 0));
            
            if (sortedParticipants.length > 0) {
              const winner = sortedParticipants[0];
              if (userScores[winner.userId]) {
                userScores[winner.userId].wins += 1;
              }
            }
          }
        } catch (leaderboardError) {
      
        }
      }
    });

    // Convert to array and sort
    const globalLeaderboard = Object.values(userScores)
      .sort((a, b) => {
        if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
        return b.wins - a.wins;
      })
      .slice(0, 50) // Top 50
      .map((user, index) => ({
        rank: index + 1,
        ...user,
        badge: index === 0 ? '🏆' : index === 1 ? '🥈' : index === 2 ? '🥉' : ''
      }));

    res.json(globalLeaderboard);
  } catch (error) {
    
    // Return mock data as fallback
    const fallbackLeaderboard = [
      { rank: 1, userId: 'user1', username: "Alex Chen", totalScore: 2450, contestsParticipated: 8, wins: 3, badge: "🏆" },
      { rank: 2, userId: 'user2', username: "Sarah Johnson", totalScore: 2380, contestsParticipated: 7, wins: 2, badge: "🥈" },
      { rank: 3, userId: 'user3', username: "Marcus Rodriguez", totalScore: 2210, contestsParticipated: 6, wins: 1, badge: "🥉" }
    ];
    
    res.json(fallbackLeaderboard);
  }
});

export default router;
