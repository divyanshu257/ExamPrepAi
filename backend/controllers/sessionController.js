const mongoose = require('mongoose');
const Session = require('../models/Session');
const StudyPlan = require('../models/StudyPlan');
const { getIsDemoMode } = require('../config/db');
const {
  getDemoSessions,
  setDemoSessions,
  getDemoStudyPlans
} = require('./studyPlanController');

/**
 * Check if demo mode is active
 */
const isDemo = () => {
  return getIsDemoMode() || !mongoose.connection || mongoose.connection.readyState !== 1;
};

/**
 * Helper to check if two dates fall on the same calendar day
 */
const isSameCalendarDay = (d1, d2) => {
  const date1 = new Date(d1);
  const date2 = new Date(d2);
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
};

/**
 * Controller: startSession
 * Sets session status to 'in-progress'
 */
const startSession = async (req, res) => {
  try {
    const { id } = req.params;

    if (isDemo()) {
      const demoSessions = getDemoSessions();
      const session = demoSessions.find((s) => String(s._id) === String(id));

      if (!session) {
        return res.status(404).json({
          success: false,
          demoMode: true,
          message: 'Session not found in demo data'
        });
      }

      session.status = 'in-progress';
      return res.status(200).json({
        success: true,
        demoMode: true,
        message: 'Session status updated to in-progress (Demo Mode)',
        session
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid session ID'
      });
    }

    const session = await Session.findById(id);
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    session.status = 'in-progress';
    await session.save();

    return res.status(200).json({
      success: true,
      demoMode: false,
      message: 'Session status updated to in-progress',
      session
    });
  } catch (error) {
    console.error('Error in startSession:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to start session',
      error: error.message
    });
  }
};

/**
 * Controller: completeSession
 * Sets session status to 'completed'
 */
const completeSession = async (req, res) => {
  try {
    const { id } = req.params;

    if (isDemo()) {
      const demoSessions = getDemoSessions();
      const session = demoSessions.find((s) => String(s._id) === String(id));

      if (!session) {
        return res.status(404).json({
          success: false,
          demoMode: true,
          message: 'Session not found in demo data'
        });
      }

      session.status = 'completed';
      return res.status(200).json({
        success: true,
        demoMode: true,
        message: 'Session status marked as completed (Demo Mode)',
        session
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid session ID'
      });
    }

    const session = await Session.findById(id);
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    session.status = 'completed';
    await session.save();

    return res.status(200).json({
      success: true,
      demoMode: false,
      message: 'Session marked as completed',
      session
    });
  } catch (error) {
    console.error('Error in completeSession:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to complete session',
      error: error.message
    });
  }
};

/**
 * Controller: missSession
 * Sets status to 'missed'.
 * Finds the next day after this session's date that has remaining capacity
 * (total scheduled minutes < dailyHours * 60) and creates a new rescheduled session.
 * If no slot is found before exam date, returns an error.
 */
const missSession = async (req, res) => {
  try {
    const { id } = req.params;

    if (isDemo()) {
      const demoSessions = getDemoSessions();
      const session = demoSessions.find((s) => String(s._id) === String(id));

      if (!session) {
        return res.status(404).json({
          success: false,
          demoMode: true,
          message: 'Session not found in demo data'
        });
      }

      // Mark current session as missed
      session.status = 'missed';

      const demoPlans = getDemoStudyPlans();
      const plan = demoPlans.find((p) => String(p._id) === String(session.studyPlanId)) || demoPlans[0] || {
        dailyHours: 4,
        examDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      };

      const dailyCapacityMinutes = (plan.dailyHours || 4) * 60;
      const examDate = new Date(plan.examDate);

      // Search for the next day after session.date that has capacity
      let candidate = new Date(session.date);
      candidate.setHours(0, 0, 0, 0);

      let bestFallbackDay = null;
      let maxRemainingCapacity = 0;

      // Check next 60 days or until exam date
      while (true) {
        candidate.setDate(candidate.getDate() + 1);

        if (candidate >= examDate) {
          break; // Exceeded exam date
        }

        // Calculate total scheduled minutes on candidate date
        const scheduledMinutesOnDay = demoSessions
          .filter(
            (s) =>
              String(s._id) !== String(session._id) &&
              s.status !== 'missed' &&
              isSameCalendarDay(s.date, candidate)
          )
          .reduce((sum, s) => sum + s.durationMinutes, 0);

        const remainingCapacity = dailyCapacityMinutes - scheduledMinutesOnDay;

        if (remainingCapacity > maxRemainingCapacity) {
          maxRemainingCapacity = remainingCapacity;
          bestFallbackDay = new Date(candidate);
        }

        if (remainingCapacity >= session.durationMinutes) {
          // Found available slot!
          rescheduledSession = {
            _id: 'demo_sess_resched_' + Date.now(),
            studyPlanId: session.studyPlanId,
            date: new Date(candidate),
            subject: session.subject,
            topic: session.topic,
            difficulty: session.difficulty,
            durationMinutes: session.durationMinutes,
            status: 'pending',
            rescheduledFrom: session._id,
            createdAt: new Date()
          };

          demoSessions.push(rescheduledSession);
          setDemoSessions(demoSessions);
          break;
        }
      }

      // If exact duration didn't fit, check best day with at least 30 mins remaining
      if (!rescheduledSession && bestFallbackDay && maxRemainingCapacity >= 30) {
        const allocated = Math.min(session.durationMinutes, maxRemainingCapacity);
        rescheduledSession = {
          _id: 'demo_sess_resched_' + Date.now(),
          studyPlanId: session.studyPlanId,
          date: new Date(bestFallbackDay),
          subject: session.subject,
          topic: session.topic,
          difficulty: session.difficulty,
          durationMinutes: allocated,
          status: 'pending',
          rescheduledFrom: session._id,
          createdAt: new Date()
        };

        demoSessions.push(rescheduledSession);
        setDemoSessions(demoSessions);
      }

      if (!rescheduledSession) {
        return res.status(400).json({
          success: false,
          demoMode: true,
          message: 'Session marked as missed, but no available capacity found before the exam date to reschedule it.',
          missedSession: session
        });
      }

      return res.status(200).json({
        success: true,
        demoMode: true,
        message: 'Session marked as missed and rescheduled to ' + rescheduledSession.date.toISOString().slice(0, 10),
        missedSession: session,
        rescheduledSession
      });
    }

    // Database mode
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid session ID'
      });
    }

    const session = await Session.findById(id);
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Mark current session as missed
    session.status = 'missed';
    await session.save();

    // Fetch parent StudyPlan to know dailyHours and examDate
    const plan = await StudyPlan.findById(session.studyPlanId);
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Associated study plan not found'
      });
    }

    const dailyCapacityMinutes = plan.dailyHours * 60;
    const examDate = new Date(plan.examDate);

    let candidate = new Date(session.date);
    candidate.setHours(0, 0, 0, 0);

    let rescheduledSession = null;
    let bestFallbackDay = null;
    let maxRemainingCapacity = 0;

    // Search day by day until exam date
    while (true) {
      candidate.setDate(candidate.getDate() + 1);

      if (candidate >= examDate) {
        break; // Exam date reached
      }

      const dayStart = new Date(candidate);
      dayStart.setHours(0, 0, 0, 0);

      const dayEnd = new Date(candidate);
      dayEnd.setHours(23, 59, 59, 999);

      // Find all non-missed sessions for this plan on candidate day
      const daySessions = await Session.find({
        studyPlanId: plan._id,
        _id: { $ne: session._id },
        date: { $gte: dayStart, $lte: dayEnd },
        status: { $ne: 'missed' }
      });

      const usedMinutes = daySessions.reduce((acc, s) => acc + s.durationMinutes, 0);
      const remainingCapacity = dailyCapacityMinutes - usedMinutes;

      if (remainingCapacity > maxRemainingCapacity) {
        maxRemainingCapacity = remainingCapacity;
        bestFallbackDay = new Date(candidate);
      }

      if (remainingCapacity >= session.durationMinutes) {
        // Slot found!
        rescheduledSession = new Session({
          studyPlanId: session.studyPlanId,
          date: new Date(candidate),
          subject: session.subject,
          topic: session.topic,
          difficulty: session.difficulty,
          durationMinutes: session.durationMinutes,
          status: 'pending',
          rescheduledFrom: session._id
        });

        await rescheduledSession.save();
        break;
      }
    }

    // If exact duration didn't fit, check best day with at least 30 mins remaining
    if (!rescheduledSession && bestFallbackDay && maxRemainingCapacity >= 30) {
      const allocated = Math.min(session.durationMinutes, maxRemainingCapacity);
      rescheduledSession = new Session({
        studyPlanId: session.studyPlanId,
        date: new Date(bestFallbackDay),
        subject: session.subject,
        topic: session.topic,
        difficulty: session.difficulty,
        durationMinutes: allocated,
        status: 'pending',
        rescheduledFrom: session._id
      });
      await rescheduledSession.save();
    }

    if (!rescheduledSession) {
      return res.status(400).json({
        success: false,
        demoMode: false,
        message: `Session marked as missed, but no available slot found before exam date (${examDate.toISOString().slice(0, 10)}) to reschedule it.`,
        missedSession: session
      });
    }

    return res.status(200).json({
      success: true,
      demoMode: false,
      message: 'Session marked as missed and rescheduled successfully.',
      missedSession: session,
      rescheduledSession
    });
  } catch (error) {
    console.error('Error in missSession:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to reschedule missed session',
      error: error.message
    });
  }
};

module.exports = {
  startSession,
  completeSession,
  missSession
};
