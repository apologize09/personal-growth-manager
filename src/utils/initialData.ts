import { Hobby, PlanItem, Badge, SmartReminder, UserReview } from '../types';

// Helper to format date relative to today
export const getRelativeDateString = (daysOffset: number): string => {
  const date = new Date('2026-05-27T01:44:10Z'); // Set to current context date
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().split('T')[0];
};

export const getInitialHobbies = (): Hobby[] => [
  {
    id: 'english-learning',
    name: 'English Learning (IELTS & Vocabulary)',
    category: 'English',
    targetMinutes: 45,
    streak: 6,
    totalDuration: 945,
    createdAt: getRelativeDateString(-30),
    color: 'indigo',
    history: {
      [getRelativeDateString(-14)]: 'Completed',
      [getRelativeDateString(-13)]: 'Completed',
      [getRelativeDateString(-12)]: 'Completed',
      [getRelativeDateString(-11)]: 'Rest Day',
      [getRelativeDateString(-10)]: 'Completed',
      [getRelativeDateString(-9)]: 'Completed',
      [getRelativeDateString(-8)]: 'Not Completed',
      [getRelativeDateString(-7)]: 'Rest Day',
      [getRelativeDateString(-6)]: 'Completed',
      [getRelativeDateString(-5)]: 'Completed',
      [getRelativeDateString(-4)]: 'Completed',
      [getRelativeDateString(-3)]: 'Completed',
      [getRelativeDateString(-2)]: 'Completed',
      [getRelativeDateString(-1)]: 'Completed',
    },
    durations: {
      [getRelativeDateString(-14)]: 50,
      [getRelativeDateString(-13)]: 45,
      [getRelativeDateString(-12)]: 60,
      [getRelativeDateString(-10)]: 45,
      [getRelativeDateString(-9)]: 45,
      [getRelativeDateString(-6)]: 55,
      [getRelativeDateString(-5)]: 45,
      [getRelativeDateString(-4)]: 45,
      [getRelativeDateString(-3)]: 50,
      [getRelativeDateString(-2)]: 45,
      [getRelativeDateString(-1)]: 60,
    }
  },
  {
    id: 'fitness-strength',
    name: 'Strength & Core Fitness',
    category: 'Fitness',
    targetMinutes: 30,
    streak: 2,
    totalDuration: 450,
    createdAt: getRelativeDateString(-30),
    color: 'emerald',
    history: {
      [getRelativeDateString(-14)]: 'Completed',
      [getRelativeDateString(-13)]: 'Rest Day',
      [getRelativeDateString(-12)]: 'Completed',
      [getRelativeDateString(-11)]: 'Completed',
      [getRelativeDateString(-10)]: 'Rest Day',
      [getRelativeDateString(-9)]: 'Completed',
      [getRelativeDateString(-8)]: 'Completed',
      [getRelativeDateString(-7)]: 'Rest Day',
      [getRelativeDateString(-6)]: 'Completed',
      [getRelativeDateString(-5)]: 'Completed',
      [getRelativeDateString(-4)]: 'Rest Day',
      [getRelativeDateString(-3)]: 'Not Completed',
      [getRelativeDateString(-2)]: 'Completed',
      [getRelativeDateString(-1)]: 'Completed',
    },
    durations: {
      [getRelativeDateString(-14)]: 30,
      [getRelativeDateString(-12)]: 30,
      [getRelativeDateString(-11)]: 40,
      [getRelativeDateString(-9)]: 30,
      [getRelativeDateString(-8)]: 35,
      [getRelativeDateString(-6)]: 30,
      [getRelativeDateString(-5)]: 30,
      [getRelativeDateString(-2)]: 35,
      [getRelativeDateString(-1)]: 30,
    }
  },
  {
    id: 'reading-books',
    name: 'Tech & Modern Literature Reading',
    category: 'Reading',
    targetMinutes: 20,
    streak: 11,
    totalDuration: 360,
    createdAt: getRelativeDateString(-20),
    color: 'amber',
    history: {
      [getRelativeDateString(-14)]: 'Completed',
      [getRelativeDateString(-13)]: 'Completed',
      [getRelativeDateString(-12)]: 'Completed',
      [getRelativeDateString(-11)]: 'Completed',
      [getRelativeDateString(-10)]: 'Completed',
      [getRelativeDateString(-9)]: 'Completed',
      [getRelativeDateString(-8)]: 'Completed',
      [getRelativeDateString(-7)]: 'Completed',
      [getRelativeDateString(-6)]: 'Completed',
      [getRelativeDateString(-5)]: 'Completed',
      [getRelativeDateString(-4)]: 'Completed',
      [getRelativeDateString(-3)]: 'Completed',
      [getRelativeDateString(-2)]: 'Completed',
      [getRelativeDateString(-1)]: 'Completed',
    },
    durations: {
      [getRelativeDateString(-14)]: 20,
      [getRelativeDateString(-13)]: 25,
      [getRelativeDateString(-12)]: 20,
      [getRelativeDateString(-11)]: 20,
      [getRelativeDateString(-10)]: 30,
      [getRelativeDateString(-9)]: 20,
      [getRelativeDateString(-8)]: 20,
      [getRelativeDateString(-7)]: 20,
      [getRelativeDateString(-6)]: 20,
      [getRelativeDateString(-5)]: 25,
      [getRelativeDateString(-4)]: 20,
      [getRelativeDateString(-3)]: 20,
      [getRelativeDateString(-2)]: 20,
      [getRelativeDateString(-1)]: 20,
    }
  },
  {
    id: 'painting',
    name: 'Digital Art & Painting Sketch',
    category: 'Art',
    targetMinutes: 40,
    streak: 0,
    totalDuration: 210,
    createdAt: getRelativeDateString(-15),
    color: 'rose',
    history: {
      [getRelativeDateString(-12)]: 'Completed',
      [getRelativeDateString(-11)]: 'Completed',
      [getRelativeDateString(-10)]: 'Not Completed',
      [getRelativeDateString(-9)]: 'Rest Day',
      [getRelativeDateString(-6)]: 'Completed',
      [getRelativeDateString(-5)]: 'Completed',
      [getRelativeDateString(-3)]: 'Completed',
      [getRelativeDateString(-2)]: 'Not Completed',
      [getRelativeDateString(-1)]: 'Rest Day',
    },
    durations: {
      [getRelativeDateString(-12)]: 40,
      [getRelativeDateString(-11)]: 45,
      [getRelativeDateString(-6)]: 40,
      [getRelativeDateString(-5)]: 50,
      [getRelativeDateString(-3)]: 40,
    }
  }
];

export const getInitialPlans = (): PlanItem[] => [
  // Today's To-Do List (May 27)
  {
    id: 'plan-today-1',
    title: 'Review 50 IELTS Vocabularies & complete 1 Reading passage',
    details: 'Use Flashcards and focus on Academic Words list.',
    timeframe: 'Today',
    priority: 'High',
    estimatedMinutes: 45,
    isCompleted: false,
    createdAt: getRelativeDateString(0),
    category: 'English'
  },
  {
    id: 'plan-today-2',
    title: 'Cardio run or Tabata workout 30 mins',
    details: 'Go to park near home or use threadmill.',
    timeframe: 'Today',
    priority: 'Medium',
    estimatedMinutes: 30,
    isCompleted: true,
    createdAt: getRelativeDateString(0),
    category: 'Fitness'
  },
  {
    id: 'plan-today-3',
    title: 'Read 15 pages of "Atomic Habits"',
    details: 'Focus on chapter 3: How to build a lasting identity.',
    timeframe: 'Today',
    priority: 'Low',
    estimatedMinutes: 20,
    isCompleted: false,
    createdAt: getRelativeDateString(0),
    category: 'Reading'
  },
  // Tomorrow's Plan (May 28)
  {
    id: 'plan-tomorrow-1',
    title: 'English listening practice (TED Talk analysis)',
    details: 'Transcribe a 10-minute speech on technological sustainability.',
    timeframe: 'Tomorrow',
    priority: 'High',
    estimatedMinutes: 35,
    isCompleted: false,
    createdAt: getRelativeDateString(0),
    category: 'English'
  },
  {
    id: 'plan-tomorrow-2',
    title: 'Draft a composition on Social Science topic',
    details: 'Argue on the impact of virtual space on modern connections.',
    timeframe: 'Tomorrow',
    priority: 'Medium',
    estimatedMinutes: 40,
    isCompleted: false,
    createdAt: getRelativeDateString(0),
    category: 'English'
  },
  // Weekly Plan
  {
    id: 'plan-week-1',
    title: 'Finish 4 mock IELTS Listening & Writing tests',
    details: 'Simulate high intensity under 1 hour timer.',
    timeframe: 'Week',
    priority: 'High',
    estimatedMinutes: 180,
    isCompleted: false,
    createdAt: getRelativeDateString(-2),
    category: 'English'
  },
  {
    id: 'plan-week-2',
    title: 'Run a 10K outdoor route',
    details: 'Keep a steady 6:00 pace. Track with sports watch.',
    timeframe: 'Week',
    priority: 'Medium',
    estimatedMinutes: 60,
    isCompleted: true,
    createdAt: getRelativeDateString(-2),
    category: 'Fitness'
  },
  // Monthly Plan
  {
    id: 'plan-month-1',
    title: 'Complete 2 full books in English',
    details: 'Currently reading: "Atomic Habits" and "Show Your Work!".',
    timeframe: 'Month',
    priority: 'High',
    estimatedMinutes: 600,
    isCompleted: false,
    createdAt: getRelativeDateString(-15),
    category: 'Reading'
  },
  {
    id: 'plan-month-2',
    title: 'Finish 2 digital portrait paintings',
    details: 'Focus on dynamic shading and realism anatomy.',
    timeframe: 'Month',
    priority: 'Medium',
    estimatedMinutes: 300,
    isCompleted: true,
    createdAt: getRelativeDateString(-15),
    category: 'Art'
  },
  // Semi-Annual Plan
  {
    id: 'plan-semian-1',
    title: 'Achieve TOEFL 105 or IELTS 7.5 band score',
    details: 'Registered for test in September. Daily tracking helps consistency.',
    timeframe: 'Semi-Annual',
    priority: 'High',
    estimatedMinutes: 5000,
    isCompleted: false,
    createdAt: getRelativeDateString(-60),
    category: 'English'
  },
  {
    id: 'plan-semian-2',
    title: 'Reduce body fat percentage to 15%',
    details: 'Maintain balanced protein intake, 4 workouts a week.',
    timeframe: 'Semi-Annual',
    priority: 'Medium',
    estimatedMinutes: 2000,
    isCompleted: false,
    createdAt: getRelativeDateString(-60),
    category: 'Fitness'
  },
  // Annual Plan
  {
    id: 'plan-annual-1',
    title: 'Speak fluent spoken English at academic conferences',
    details: 'Practice shadowing, online forums, public speaking simulator.',
    timeframe: 'Annual',
    priority: 'High',
    estimatedMinutes: 12000,
    isCompleted: false,
    createdAt: getRelativeDateString(-120),
    category: 'English'
  },
  {
    id: 'plan-annual-2',
    title: 'Create an art portfolio with 15 master pieces',
    details: 'Collect, print, and compile best digital works.',
    timeframe: 'Annual',
    priority: 'Medium',
    estimatedMinutes: 4000,
    isCompleted: false,
    createdAt: getRelativeDateString(-120),
    category: 'Art'
  },
  // Five-Year Long-Term Plan
  {
    id: 'plan-fiveyr-1',
    title: 'Relocate or work in an international global environment',
    details: 'Unlock pathways using English, engineering skills, and connections.',
    timeframe: 'Five-Year',
    priority: 'High',
    estimatedMinutes: 50000,
    isCompleted: false,
    createdAt: getRelativeDateString(-200)
  },
  {
    id: 'plan-fiveyr-2',
    title: 'Develop an independent creative studio or workshop brand',
    details: 'Sustain on secondary creator income and premium design releases.',
    timeframe: 'Five-Year',
    priority: 'Medium',
    estimatedMinutes: 30000,
    isCompleted: false,
    createdAt: getRelativeDateString(-200)
  }
];

export const getInitialBadges = (): Badge[] => [
  {
    id: 'badge-1',
    title: 'First Step Taken',
    description: 'Check in to any hobby or plan for the very first time',
    icon: 'Footprints',
    condition: 'Complete 1 hobby check-in',
    unlockedAt: getRelativeDateString(-14),
  },
  {
    id: 'badge-2',
    title: 'Polyglot Devotee',
    description: 'Maintain a 5-day streak in English learning',
    icon: 'Languages',
    condition: '5-Day English Streak',
    unlockedAt: getRelativeDateString(-2),
  },
  {
    id: 'badge-3',
    title: 'Unstoppable Habit',
    description: 'Complete 10 consecutive days of reading literature',
    icon: 'BookOpen',
    condition: '10-Day Reading Streak',
    unlockedAt: getRelativeDateString(-1),
  },
  {
    id: 'badge-4',
    title: 'Olympian Resolve',
    description: 'Record a total fitness accumulated time of 300 minutes',
    icon: 'Dumbbell',
    condition: '300 Total Fitness Minutes',
    unlockedAt: getRelativeDateString(-6),
  },
  {
    id: 'badge-5',
    title: 'Perfect Week',
    description: 'Archive a 100% plan completion rating in a week timeframe',
    icon: 'Sparkles',
    condition: 'Complete all goals in Weekly Plan',
    unlockedAt: undefined, // Locked initially
  },
  {
    id: 'badge-6',
    title: 'Grand Visionary',
    description: 'Draft a comprehensive Five-Year plan with 2+ goals in place',
    icon: 'Compass',
    condition: 'Create 2+ active goals in 5-Year timeline',
    unlockedAt: getRelativeDateString(-3),
  }
];

export const getInitialReminders = (): SmartReminder[] => [
  {
    id: 'rem-1',
    title: 'Morning IELTS Vocabulary Check 📚',
    time: '08:30',
    days: [1, 2, 3, 4, 5], // Mon-Fri
    isActive: true,
    hobbyId: 'english-learning'
  },
  {
    id: 'rem-2',
    title: 'Post-Work Calisthenics Routine 🏋️',
    time: '18:15',
    days: [1, 3, 5], // Mon, Wed, Fri
    isActive: true,
    hobbyId: 'fitness-strength'
  },
  {
    id: 'rem-3',
    title: 'Bedtime Reading & Journal Session 📖',
    time: '22:30',
    days: [0, 1, 2, 3, 4, 5, 6], // Every day
    isActive: false,
    hobbyId: 'reading-books'
  }
];

export const getInitialReviews = (): UserReview[] => [
  {
    id: 'rev-1',
    type: 'Weekly',
    createdAt: getRelativeDateString(-3),
    periodLabel: 'Week 21, 2026',
    growthScore: 84,
    englishCompletedCount: 5,
    hobbiesCompletedCount: 9,
    plansCompletedCount: 3,
    highlights: [
      'Mastered 100 IELTS vocabulary words about sociology & global technology.',
      'Achieved a massive 11-day continuous streak in literature reading.',
      'Completed a long-overdue 10K outdoor endurance pace run.',
    ],
    reflectionText: 'Felt highly energetic on workdays. The visual check-ins really helped spark motivation when I got home from work. Next week, I plan on budgeting additional digital sketch hours on art painting.'
  },
  {
    id: 'rev-2',
    type: 'Monthly',
    createdAt: getRelativeDateString(-15),
    periodLabel: 'April 2026',
    growthScore: 80,
    englishCompletedCount: 18,
    hobbiesCompletedCount: 32,
    plansCompletedCount: 8,
    highlights: [
      'Finished reading the entire book "Atomic Habits" (English Edition).',
      'Completed 2 high-contrast nature oil paintings sketch.',
      'Secured regular fitness training, averaging 4 workouts per week.',
    ],
    reflectionText: 'April was a pivotal transition. Setting priorities as High/Medium/Low on monthly goals prevented clutter overwhelm. English skills got noticeably sharper, especially audio parsing.'
  }
];
