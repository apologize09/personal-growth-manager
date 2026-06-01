import React, { useState, useEffect } from 'react';
import { Hobby, PlanItem, Badge, SmartReminder, UserReview, HobbyCategory, PlanTimeframe } from './types';
import { translations, Language } from './utils/translations';
import {
  getInitialHobbies,
  getInitialPlans,
  getInitialBadges,
  getInitialReminders,
  getInitialReviews,
  getRelativeDateString
} from './utils/initialData';

// Subcomponents
import CalendarView from './components/CalendarView';
import HobbyTracker from './components/HobbyTracker';
import PlanManager from './components/PlanManager';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import Reminders from './components/Reminders';

// Icons
import {
  Sparkles,
  Target,
  Timer,
  Calendar as CalendarIcon,
  TrendingUp,
  Bell,
  CheckCircle,
  Lightbulb,
  BookOpen,
  Dumbbell,
  Compass,
  Trophy,
  Activity,
  Award,
  CircleAlert,
  Moon,
  Sun,
  X,
  Wifi,
  Battery,
  User,
  Heart
} from 'lucide-react';

export default function App() {
  // Global States
  const [hobbies, setHobbies] = useState<Hobby[]>(() => {
    const saved = localStorage.getItem('apex_growth_hobbies');
    return saved ? JSON.parse(saved) : getInitialHobbies();
  });

  const [plans, setPlans] = useState<PlanItem[]>(() => {
    const saved = localStorage.getItem('apex_growth_plans');
    return saved ? JSON.parse(saved) : getInitialPlans();
  });

  const [badges, setBadges] = useState<Badge[]>(() => {
    const saved = localStorage.getItem('apex_growth_badges');
    return saved ? JSON.parse(saved) : getInitialBadges();
  });

  const [reminders, setReminders] = useState<SmartReminder[]>(() => {
    const saved = localStorage.getItem('apex_growth_reminders');
    return saved ? JSON.parse(saved) : getInitialReminders();
  });

  const [reviews, setReviews] = useState<UserReview[]>(() => {
    const saved = localStorage.getItem('apex_growth_reviews');
    return saved ? JSON.parse(saved) : getInitialReviews();
  });

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('apex_growth_is_dark');
    return saved ? JSON.parse(saved) : false; // default to clean iOS light mode
  });

  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('apex_growth_lang');
    return (saved === 'en' || saved === 'zh') ? saved : 'en';
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'planner' | 'hobbies' | 'calendar' | 'analytics' | 'settings'>('dashboard');

  // Interactive celebratory feedback popup
  const [celebrationMessage, setCelebrationMessage] = useState<string | null>(null);
  
  // Real-time custom iOS Toast alert for schedules triggering
  const [scheduledAlert, setScheduledAlert] = useState<string | null>(null);

  const t = translations[language];

  // Synchronization local persistence
  useEffect(() => {
    localStorage.setItem('apex_growth_hobbies', JSON.stringify(hobbies));
  }, [hobbies]);

  useEffect(() => {
    localStorage.setItem('apex_growth_plans', JSON.stringify(plans));
  }, [plans]);

  useEffect(() => {
    localStorage.setItem('apex_growth_badges', JSON.stringify(badges));
  }, [badges]);

  useEffect(() => {
    localStorage.setItem('apex_growth_reminders', JSON.stringify(reminders));
  }, [reminders]);

  useEffect(() => {
    localStorage.setItem('apex_growth_reviews', JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    localStorage.setItem('apex_growth_is_dark', JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    localStorage.setItem('apex_growth_lang', language);
  }, [language]);

  // Handle Toast Alarm notification trigger
  const triggerSimAlarm = (text: string) => {
    setScheduledAlert(text);
    // Auto clear after 4 seconds
    setTimeout(() => {
      setScheduledAlert(null);
    }, 4500);
  };

  // Central Positive Reward Celebrator Trigger
  const triggerCelebration = (message: string) => {
    setCelebrationMessage(message);
    // Auto unlock appropriate badges dynamically
    checkAndUnlockBadges();
  };

  // Core action handlers
  // 1. Calendar Status update
  const handleCalendarCheckIn = (
    hobbyId: string,
    dateStr: string,
    status: 'Completed' | 'Not Completed' | 'Rest Day'
  ) => {
    setHobbies(prevHobbies => {
      return prevHobbies.map(hobby => {
        if (hobby.id !== hobbyId) return hobby;

        const originalStatus = hobby.history[dateStr];
        const updatedHistory = { ...hobby.history, [dateStr]: status };
        
        let updatedStreak = hobby.streak;
        let updatedTotalDuration = hobby.totalDuration;
        const durationForThisDate = hobby.durations[dateStr] || 0;
        const targetMin = hobby.targetMinutes;

        // Calculate custom streak adjustment
        if (status === 'Completed' && originalStatus !== 'Completed') {
          updatedStreak += 1;
          // Add default target session minutes if no preceding hours saved on this date
          if (durationForThisDate === 0) {
            hobby.durations[dateStr] = targetMin;
            updatedTotalDuration += targetMin;
          }
        } else if (status === 'Rest Day' && originalStatus !== 'Rest Day') {
          // Rest days should preserve streaks (iOS habit standard)
          if (originalStatus === 'Completed') {
            updatedStreak = Math.max(0, updatedStreak - 1);
            updatedTotalDuration = Math.max(0, updatedTotalDuration - durationForThisDate);
            delete hobby.durations[dateStr];
          }
        } else if (status === 'Not Completed' && originalStatus === 'Completed') {
          updatedStreak = Math.max(0, updatedStreak - 1);
          updatedTotalDuration = Math.max(0, updatedTotalDuration - durationForThisDate);
          delete hobby.durations[dateStr];
        }

        return {
          ...hobby,
          history: updatedHistory,
          streak: updatedStreak,
          totalDuration: updatedTotalDuration
        };
      });
    });

    if (status === 'Completed') {
      triggerCelebration(`Fantastic effort! Completed check-in logged for ${hobbies.find(h => h.id === hobbyId)?.name}!`);
    } else if (status === 'Rest Day') {
      triggerCelebration(`Scheduled rest day registered. Recover well to protect your high streak multipliers!`);
    }
  };

  // 2. Logging session duration
  const handleRecordHobbyDuration = (hobbyId: string, minutes: number) => {
    const todayStr = getRelativeDateString(0);

    setHobbies(prevHobbies => {
      return prevHobbies.map(hobby => {
        if (hobby.id !== hobbyId) return hobby;

        const prevDateMinutes = hobby.durations[todayStr] || 0;
        const newDateMinutes = prevDateMinutes + minutes;
        
        const histValue = newDateMinutes >= hobby.targetMinutes ? 'Completed' : 'Completed'; // Partial log counts as complete too

        const isNewCheckin = !hobby.history[todayStr] || hobby.history[todayStr] === 'Not Completed';
        const updatedStreak = isNewCheckin ? hobby.streak + 1 : hobby.streak;

        return {
          ...hobby,
          streak: updatedStreak,
          totalDuration: hobby.totalDuration + minutes,
          durations: {
            ...hobby.durations,
            [todayStr]: newDateMinutes
          },
          history: {
            ...hobby.history,
            [todayStr]: histValue
          }
        };
      });
    });
  };

  // 3. Setup new Hobby / English tracking project
  const handleAddHobby = (
    name: string,
    category: HobbyCategory,
    targetMinutes: number,
    color: string
  ) => {
    const newHobby: Hobby = {
      id: `${category.toLowerCase()}-${Date.now()}`,
      name,
      category,
      targetMinutes,
      streak: 0,
      totalDuration: 0,
      createdAt: getRelativeDateString(0),
      color,
      history: {},
      durations: {}
    };
    setHobbies(prev => [...prev, newHobby]);
  };

  // 4. Delete Hobby
  const handleDeleteHobby = (id: string) => {
    setHobbies(prev => prev.filter(h => h.id !== id));
  };

  // 5. Add Custom Plan Matrix target
  const handleAddPlan = (
    title: string,
    details: string,
    timeframe: PlanTimeframe,
    priority: 'High' | 'Medium' | 'Low',
    estimatedMinutes: number,
    category?: HobbyCategory
  ) => {
    const newPlan: PlanItem = {
      id: `plan-${Date.now()}`,
      title,
      details,
      timeframe,
      priority,
      estimatedMinutes,
      isCompleted: false,
      createdAt: getRelativeDateString(0),
      category
    };
    setPlans(prev => [newPlan, ...prev]);
  };

  // 6. Delete plan item
  const handleDeletePlan = (id: string) => {
    setPlans(prev => prev.filter(p => p.id !== id));
  };

  // 7. Toggle Plan Completed
  const handleTogglePlanCompleted = (id: string) => {
    let wasCompleted = false;
    let targetTitle = '';

    setPlans(prevPlans => {
      return prevPlans.map(plan => {
        if (plan.id === id) {
          wasCompleted = !plan.isCompleted;
          targetTitle = plan.title;
          return { ...plan, isCompleted: wasCompleted };
        }
        return plan;
      });
    });

    if (wasCompleted) {
      triggerCelebration(`Goal Accomplished: "${targetTitle}" achieved! Keep climbing.`);
    }
  };

  // 8. Add periodic Review Reflection
  const handleAddReview = (
    type: 'Weekly' | 'Monthly',
    periodLabel: string,
    highlights: string[],
    reflectionText: string,
    growthScore: number
  ) => {
    const newReview: UserReview = {
      id: `rev-${Date.now()}`,
      type,
      createdAt: getRelativeDateString(0),
      periodLabel,
      growthScore,
      englishCompletedCount: plans.filter(p => p.category === 'English' && p.isCompleted).length,
      hobbiesCompletedCount: hobbies.reduce((sum, h) => sum + Object.values(h.history).filter(s => s === 'Completed').length, 0),
      plansCompletedCount: plans.filter(p => p.isCompleted).length,
      reflectionText,
      highlights
    };
    setReviews(prev => [newReview, ...prev]);
  };

  // 9. Reminders Management
  const handleToggleReminder = (id: string) => {
    setReminders(prev => {
      return prev.map(rem => {
        if (rem.id !== id) return rem;
        const val = !rem.isActive;
        if (val) {
          triggerCelebration(`Alarms Active: Smart reminder for ${rem.time} has been set.`);
        }
        return { ...rem, isActive: val };
      });
    });
  };

  const handleAddReminder = (
    title: string,
    time: string,
    days: number[],
    hobbyId?: string
  ) => {
    const newRem: SmartReminder = {
      id: `rem-${Date.now()}`,
      title,
      time,
      days,
      isActive: true,
      hobbyId
    };
    setReminders(prev => [...prev, newRem]);
  };

  // System Database Reset (Re-seed sandbox original profiles)
  const handleResetDatabase = () => {
    setHobbies(getInitialHobbies());
    setPlans(getInitialPlans());
    setBadges(getInitialBadges());
    setReminders(getInitialReminders());
    setReviews(getInitialReviews());
    triggerCelebration('All habit database systems re-seeded cleanly to original sandbox templates!');
  };

  // Dynamic Badge Unlocking Engine
  const checkAndUnlockBadges = () => {
    setBadges(prevBadges => {
      const todayStr = getRelativeDateString(0);
      return prevBadges.map(badge => {
        if (badge.unlockedAt) return badge; // already unlocked

        let shouldUnlock = false;

        if (badge.id === 'badge-5') {
          // 'Complete all goals in Weekly Plan'
          const weeklyPlans = plans.filter(p => p.timeframe === 'Week');
          if (weeklyPlans.length > 0 && weeklyPlans.every(p => p.isCompleted)) {
            shouldUnlock = true;
          }
        }

        if (shouldUnlock) {
          triggerCelebration(`🏆 Achievement Unlocked: "${badge.title}" - ${badge.description}!`);
          return { ...badge, unlockedAt: todayStr };
        }

        return badge;
      });
    });
  };

  // Calculations for Today's progress circular ring
  const todayDateStr = getRelativeDateString(0);
  const todaysHobbiesCheckins = hobbies.map(h => h.history[todayDateStr]);
  const completedCheckins = todaysHobbiesCheckins.filter(s => s === 'Completed').length;
  const activeHobbiesCount = hobbies.length || 1;
  const completionPercent = Math.round((completedCheckins / activeHobbiesCount) * 100);

  // Today's pending task details
  const todaysToDos = plans.filter(p => p.timeframe === 'Today');
  const pendingToDosCount = todaysToDos.filter(t => !t.isCompleted).length;

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? 'bg-[#09090b] text-white dark' : 'bg-[#f4f4f5] text-neutral-900'}`}>
      
      {/* Dynamic iOS Toast Alarm Simulation banner (slides from top of viewport) */}
      {scheduledAlert && (
        <div id="ios-toast-alarm" className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-sm px-4 animate-bounce">
          <div className="bg-neutral-900/90 dark:bg-white/95 text-white dark:text-neutral-900 p-4 rounded-3xl shadow-xl border border-neutral-800 dark:border-neutral-200 backdrop-blur-md flex items-start gap-3">
            <div className="p-2 bg-indigo-500 rounded-2xl text-white shrink-0 mt-0.5">
              <Bell className="w-5 h-5 animate-swing" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-indigo-400 dark:text-indigo-600">
                  SMART REMINDER ALARM
                </span>
                <span className="text-[10px] text-neutral-400 dark:text-neutral-500 font-bold">
                  Just now
                </span>
              </div>
              <h4 className="text-xs font-bold mt-1 leading-snug">
                {scheduledAlert}
              </h4>
              <p className="text-[10px] text-neutral-400 dark:text-neutral-500 font-medium mt-0.5">
                Practice makes permanent. Action your goals!
              </p>
            </div>
            <button onClick={() => setScheduledAlert(null)} className="text-neutral-400 dark:text-neutral-500 hover:text-white dark:hover:text-black">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Celebratory reward badge modal card popup */}
      {celebrationMessage && (
        <div id="celebration-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-neutral-900 border border-indigo-100 dark:border-neutral-800 p-6 rounded-3xl max-w-md w-full shadow-2xl text-center space-y-4 animate-scaleUp">
            <div className="w-16 h-16 bg-amber-100 dark:bg-amber-950/40 text-amber-500 rounded-full flex items-center justify-center mx-auto text-3xl">
              ✨
            </div>
            
            <h3 className="text-base font-extrabold text-neutral-900 dark:text-white">
              Growth Milestone Achieved!
            </h3>
            
            <p className="text-xs text-neutral-550 dark:text-neutral-405 leading-relaxed">
              {celebrationMessage}
            </p>

            <button
              id="celebrate-dismiss-btn"
              onClick={() => setCelebrationMessage(null)}
              className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-extrabold text-xs rounded-xl transition-all cursor-pointer shadow-sm"
            >
              Continue Journey
            </button>
          </div>
        </div>
      )}

      {/* Main Container Workspace */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 sm:py-6 md:py-10">
        
        {/* Main Header Display Layout */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 sm:mb-8">
          <div>
            <div className="flex items-center gap-2 flex-wrap text-[10px] sm:text-xs">
              <span className="px-2 py-0.5 bg-indigo-500 text-white text-[9px] font-extrabold rounded-full uppercase tracking-wider">
                {t.sysMap}
              </span>
              <span className="font-semibold text-neutral-400 dark:text-neutral-500">
                {t.sandboxEdition}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight text-neutral-900 dark:text-white mt-1 flex items-center gap-1.5">
              {t.title}
              <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
            </h1>
          </div>

          {/* Quick Stats Panel */}
          <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
            <div className="flex items-center gap-2 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 py-1.5 px-3 rounded-2xl shadow-xs">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <div className="text-[11px] leading-tight">
                <span className="font-extrabold text-neutral-850 dark:text-neutral-200 block">
                  {t.successIndex}: {completionPercent}%
                </span>
                <span className="text-[9px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider block">
                  {completedCheckins}/{activeHobbiesCount} {t.stampsDone}
                </span>
              </div>
            </div>

            <button
               id="header-theme-toggle"
               onClick={() => setIsDarkMode(!isDarkMode)}
               className="p-2 sm:p-3 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl sm:rounded-2xl hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300 transition-all cursor-pointer shadow-xs"
               title="Toggle Theme"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Mobile Swipeable Tab Switcher (左右滑动式的功能模块切换) */}
        <div id="mobile-swipeable-nav-container" className="lg:hidden relative mb-4">
          <div 
            id="mobile-swipeable-nav" 
            className="w-full flex items-center gap-2 overflow-x-auto scrollbar-none snap-x snap-mandatory py-2.5 px-1"
          >
            <button
              id="m-tab-dashboard"
              onClick={() => setActiveTab('dashboard')}
              className={`snap-start flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-black transition-all cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-neutral-950 dark:bg-white text-white dark:text-neutral-900 shadow-md shadow-black/10'
                  : 'bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-800'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>{t.tabToday}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 inline-block animate-pulse ml-0.5" />
            </button>

            <button
              id="m-tab-planner"
              onClick={() => setActiveTab('planner')}
              className={`snap-start flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-black transition-all cursor-pointer ${
                activeTab === 'planner'
                  ? 'bg-neutral-950 dark:bg-white text-white dark:text-neutral-900 shadow-md shadow-black/10'
                  : 'bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-800'
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              <span>{t.tabPlanner}</span>
              <span className="text-[10px] font-bold text-neutral-400">({plans.length})</span>
            </button>

            <button
              id="m-tab-hobbies"
              onClick={() => setActiveTab('hobbies')}
              className={`snap-start flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-black transition-all cursor-pointer ${
                activeTab === 'hobbies'
                  ? 'bg-neutral-950 dark:bg-white text-white dark:text-neutral-900 shadow-md shadow-black/10'
                  : 'bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-800'
              }`}
            >
              <Timer className="w-3.5 h-3.5" />
              <span>{t.tabHobbies}</span>
              <span className="text-[10px] font-bold text-neutral-400">({hobbies.length})</span>
            </button>

            <button
              id="m-tab-calendar"
              onClick={() => setActiveTab('calendar')}
              className={`snap-start flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-black transition-all cursor-pointer ${
                activeTab === 'calendar'
                  ? 'bg-neutral-950 dark:bg-white text-white dark:text-neutral-900 shadow-md shadow-black/10'
                  : 'bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-800'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              <span>{t.tabCalendar}</span>
            </button>

            <button
              id="m-tab-analytics"
              onClick={() => setActiveTab('analytics')}
              className={`snap-start flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-black transition-all cursor-pointer ${
                activeTab === 'analytics'
                  ? 'bg-neutral-950 dark:bg-white text-white dark:text-neutral-900 shadow-md shadow-black/10'
                  : 'bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-800'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>{t.tabStats}</span>
              <span className="text-[10px] text-amber-500 font-bold">({badges.filter(b => b.unlockedAt).length})</span>
            </button>

            <button
              id="m-tab-settings"
              onClick={() => setActiveTab('settings')}
              className={`snap-start flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-black transition-all cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-neutral-950 dark:bg-white text-white dark:text-neutral-900 shadow-md shadow-black/10'
                  : 'bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-800'
              }`}
            >
              <Bell className="w-3.5 h-3.5" />
              <span>{t.tabSettings}</span>
            </button>
          </div>
          
          {/* Elegant horizontal fading indicating scroll overflow clipping */}
          <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-neutral-50 dark:from-[#09090b] to-transparent pointer-events-none z-10" />
        </div>

        {/* Dashboard Sections Multi-Pane Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 md:gap-8">
          
          {/* iOS Device frame Simulated Navigation Column (Sticky on left on large desktop) */}
          <div className="hidden lg:block lg:col-span-1 space-y-4">
            <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-4.5 shadow-sm space-y-3.5 sticky top-6">
              <div className="text-xs font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider px-2">
                {language === 'en' ? 'Simulated Screen Apps' : '沙盒应用程序面板'}
              </div>

              {/* Navigation Button Hub */}
              <nav className="space-y-1.5 flex flex-col">
                <button
                  id="tab-dashboard"
                  onClick={() => setActiveTab('dashboard')}
                  className={`w-full py-3 px-4 rounded-2xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                    activeTab === 'dashboard'
                      ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 shadow-sm'
                      : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Activity className="w-4.5 h-4.5" />
                    {t.tabToday}
                  </span>
                  <span className="text-[10px] font-bold py-0.5 px-2 bg-indigo-500 text-white rounded-full">
                    {language === 'en' ? 'Active' : '运行中'}
                  </span>
                </button>

                <button
                  id="tab-planner"
                  onClick={() => setActiveTab('planner')}
                  className={`w-full py-3 px-4 rounded-2xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                    activeTab === 'planner'
                      ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 shadow-sm'
                      : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Target className="w-4.5 h-4.5" />
                    {t.tabPlanner}
                  </span>
                  <span className="text-[10px] font-semibold text-neutral-400">
                    {language === 'en' ? `${plans.length} items` : `${plans.length} 特别条目`}
                  </span>
                </button>

                <button
                  id="tab-hobbies"
                  onClick={() => setActiveTab('hobbies')}
                  className={`w-full py-3 px-4 rounded-2xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                    activeTab === 'hobbies'
                      ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 shadow-sm'
                      : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Timer className="w-4.5 h-4.5" />
                    {t.tabHobbies}
                  </span>
                  <span className="text-[10px] font-semibold text-neutral-400">
                    {language === 'en' ? `${hobbies.length} projects` : `${hobbies.length} 习惯大类`}
                  </span>
                </button>

                <button
                  id="tab-calendar"
                  onClick={() => setActiveTab('calendar')}
                  className={`w-full py-3 px-4 rounded-2xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                    activeTab === 'calendar'
                      ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 shadow-sm'
                      : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <CalendarIcon className="w-4.5 h-4.5" />
                    {t.tabCalendar}
                  </span>
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-indigo-500" />
                </button>

                <button
                  id="tab-analytics"
                  onClick={() => setActiveTab('analytics')}
                  className={`w-full py-3 px-4 rounded-2xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                    activeTab === 'analytics'
                      ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 shadow-sm'
                      : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Trophy className="w-4.5 h-4.5" />
                    {t.tabStats}
                  </span>
                  <span className="text-[10px] font-semibold text-amber-500">
                    {language === 'en' ? `${badges.filter(b => b.unlockedAt).length} Badges` : `${badges.filter(b => b.unlockedAt).length} 枚徽章`}
                  </span>
                </button>

                <button
                  id="tab-settings"
                  onClick={() => setActiveTab('settings')}
                  className={`w-full py-3 px-4 rounded-2xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                    activeTab === 'settings'
                      ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 shadow-sm'
                      : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Bell className="w-4.5 h-4.5" />
                    {t.tabSettings}
                  </span>
                  <span className="text-[10px] font-semibold text-neutral-400">
                    {language === 'en' ? 'OLED toggle' : '提醒与设置'}
                  </span>
                </button>
              </nav>

              {/* iOS mini tips Box */}
              <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 text-[11px] text-neutral-500 dark:text-neutral-400 leading-relaxed font-medium">
                <span className="font-bold flex items-center gap-1.5 text-neutral-800 dark:text-white mb-1">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0" /> {language === 'en' ? 'Focus Coach Quote:' : '自律教练寄语 :'}
                </span>
                {language === 'en' 
                  ? '"An identity is simply a set of repeated, visual, incremental small victories." — Atomic Habits.'
                  : '“所谓塑造身份认同，不过是一系列不断重复、清晰可见、积微成著的微小胜利。” ——《原子习惯》'}
              </div>
            </div>
          </div>

          {/* Core content block representing the active Screen app routing */}
          <main className="lg:col-span-3 space-y-4 sm:space-y-6">
            
            {/* 1. Main Summary Dashboard Applet tab */}
            {activeTab === 'dashboard' && (
              <div id="dashboard-tab-content" className="space-y-6">
                
                {/* Hero Greeting & Circular Progress Ring Block */}
                <div className="bg-gradient-to-r from-indigo-500 via-indigo-600 to-violet-600 text-white rounded-2xl md:rounded-3xl p-4 md:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 md:gap-6">
                  <div className="space-y-1 sm:space-y-1.5 flex-1">
                    <span className="px-2 py-0.5 bg-white/20 text-[9px] md:text-[10px] font-extrabold rounded-md uppercase tracking-wider block w-max">
                      {t.datesAgenda}
                    </span>
                    <h2 className="text-lg sm:text-2xl font-black tracking-tight leading-tight">
                      {t.greeting}
                    </h2>
                    <p className="hidden md:block text-xs text-indigo-100 font-medium leading-relaxed max-w-sm">
                      {t.subGreeting}
                    </p>
                    
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <span className="px-2 py-0.5 bg-white/10 rounded-md text-[9px] font-bold flex items-center gap-1">
                        {t.englishStreak}
                      </span>
                      <span className="px-2 py-0.5 bg-white/10 rounded-md text-[9px] font-bold flex items-center gap-1">
                        {t.readingStreak}
                      </span>
                    </div>
                  </div>

                  {/* Circular SVG Progress widget */}
                  <div className="flex items-center gap-3 bg-white/10 p-2.5 sm:p-4 rounded-xl sm:rounded-2xl shrink-0">
                    <div className="relative w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center">
                      <svg className="w-12 h-12 sm:w-16 sm:h-16 transform -rotate-90">
                        {/* Underlay ring - small screen */}
                        <circle
                          cx="24"
                          cy="24"
                          r="20"
                          className="stroke-white/20 fill-none sm:hidden"
                          strokeWidth="3.5"
                        />
                        {/* Underlay ring - desktop screens */}
                        <circle
                          cx="32"
                          cy="32"
                          r="28"
                          className="stroke-white/20 fill-none hidden sm:block"
                          strokeWidth="5"
                        />
                        {/* Overlay animated ring - small screen */}
                        <circle
                          cx="24"
                          cy="24"
                          r="20"
                          className="stroke-white fill-none transition-all duration-700 sm:hidden"
                          strokeWidth="3.5"
                          strokeDasharray="125.66"
                          strokeDashoffset={125.66 - (125.66 * (completionPercent || 0)) / 100}
                        />
                        {/* Overlay animated ring - desktop screens */}
                        <circle
                          cx="32"
                          cy="32"
                          r="28"
                          className="stroke-white fill-none transition-all duration-700 hidden sm:block"
                          strokeWidth="5"
                          strokeDasharray="175.92"
                          strokeDashoffset={175.92 - (175.92 * (completionPercent || 0)) / 100}
                        />
                      </svg>
                      {/* Percent Inside */}
                      <span className="absolute inset-0 flex items-center justify-center text-[10px] sm:text-xs font-black">
                        {completionPercent}%
                      </span>
                    </div>

                    <div className="text-[11px] sm:text-xs leading-normal">
                      <span className="font-extrabold block text-xs sm:text-[13px]">{t.checkinProgress}</span>
                      <span className="text-indigo-200 font-bold block mt-0.5">
                        {completedCheckins} {t.of} {activeHobbiesCount} {t.completeWord}
                      </span>
                      <span className="text-[9px] font-bold text-white/70 uppercase">
                        {pendingToDosCount} {t.pendingTasks}
                      </span>
                    </div>
                  </div>
                </div>

                {/* English Priority Focus Widget (English learning core element) */}
                <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
                      <BookOpen className="w-4.5 h-4.5" /> {language === 'en' ? 'Priority Module: English Growth (IELTS Focus)' : '核心自律大类: 英语提升 (雅思专项突破)'}
                    </span>
                    <span className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/40 text-[10px] text-indigo-700 dark:text-indigo-300 font-bold rounded">
                      {language === 'en' ? 'IELTS Goal: band 7.5' : '雅思奋斗目标: 总分 7.5'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-neutral-50 dark:bg-neutral-950 p-4 rounded-2xl space-y-3 border border-neutral-100 dark:border-neutral-800">
                      <h4 className="text-sm font-bold text-neutral-800 dark:text-white">
                        {language === 'en' ? "Today's Targeted English Plan" : '今日英语攻坚清单'}
                      </h4>
                      <p className="text-xs text-neutral-500 dark:text-neutral-450 leading-relaxed font-semibold">
                        {language === 'en' ? '"Review 50 IELTS Vocabularies & complete 1 Exam Reading passage"' : '“复习50个核心词汇并做完1篇阅读真题”'}
                      </p>
                      
                      <div className="flex gap-2">
                        <button
                          id="dash-complete-english-action"
                          onClick={() => {
                            const englishItem = plans.find(p => p.category === 'English' && p.timeframe === 'Today');
                            if (englishItem) {
                              handleTogglePlanCompleted(englishItem.id);
                            } else {
                              triggerCelebration(language === 'en' ? 'Mastered 50 high-priority academic words for index checks!' : '已成功记忆50个高权重雅思考试必备学术词汇！');
                            }
                          }}
                          className="px-3.5 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-white text-[11px] font-black rounded-lg cursor-pointer"
                        >
                          {language === 'en' ? 'Mark Complete' : '打卡完毕'}
                        </button>
                        <button
                          id="dash-switch-english-app"
                          onClick={() => setActiveTab('hobbies')}
                          className="px-3 py-1.5 bg-neutral-200 hover:bg-neutral-300 dark:bg-neutral-805 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 text-[11px] font-bold rounded-lg cursor-pointer"
                        >
                          {language === 'en' ? 'Launch stopwatch' : '开启计时器'}
                        </button>
                      </div>
                    </div>

                    <div className="bg-neutral-50 dark:bg-neutral-950 p-4 rounded-2xl space-y-2 border border-neutral-100 dark:border-neutral-800 flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wide block">
                          {language === 'en' ? 'IELTS Tracking Index' : '累积打卡时间统计'}
                        </span>
                        <div className="text-lg font-black text-neutral-800 dark:text-white mt-1">
                          945 <span className="text-xs font-semibold text-neutral-400">{language === 'en' ? 'total minutes' : '累积坚持分钟'}</span>
                        </div>
                        <p className="text-[10px] text-neutral-500 mt-1">
                          {language === 'en' ? 'Calculated from past speech logs and checklists.' : '统计自历史阅读清单和真题词汇精读记录。'}
                        </p>
                      </div>
                      <div className="text-[10px] text-indigo-600 font-bold italic">
                        {language === 'en' ? 'Tip: Practice shadowing on ted talks to boost listening.' : '小建议：尝试跟读TED演讲，提升语感。'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Subgrid Today's Plans & Quick Check-ins */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Today's High Priority To Dos Checklist */}
                  <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 rounded-3xl shadow-xs space-y-4">
                    <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-850 pb-3">
                      <h3 className="text-sm font-bold text-neutral-850 dark:text-white flex items-center gap-1.5">
                        <CheckCircle className="w-5 h-5 text-indigo-500" /> Today's Priorities ({todaysToDos.length})
                      </h3>
                      <button
                        id="dash-goto-planner"
                        onClick={() => setActiveTab('planner')}
                        className="text-[11px] font-black text-indigo-500 hover:underline"
                      >
                        Navigate Planner
                      </button>
                    </div>

                    {todaysToDos.length === 0 ? (
                      <p className="text-xs text-neutral-450 text-center py-4">No remaining high/medium targets for today.</p>
                    ) : (
                      <div className="space-y-3">
                        {todaysToDos.slice(0, 3).map(todo => (
                          <div
                            id={`dash-todo-item-${todo.id}`}
                            key={todo.id}
                            className="flex items-start gap-2.5 p-2 bg-neutral-50 dark:bg-neutral-950/40 rounded-xl border border-neutral-100 dark:border-neutral-850"
                          >
                            <button
                              id={`dash-todo-checkbox-${todo.id}`}
                              onClick={() => handleTogglePlanCompleted(todo.id)}
                              className={`w-4.5 h-4.5 rounded-md border mt-0.5 transition-all text-[9.5px] font-black flex items-center justify-center cursor-pointer ${
                                todo.isCompleted ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-neutral-350 dark:border-neutral-700'
                              }`}
                            >
                              {todo.isCompleted && '✓'}
                            </button>
                            <div className="flex-1">
                              <span className={`text-xs block font-bold leading-tight ${todo.isCompleted ? 'line-through text-neutral-400' : 'text-neutral-800 dark:text-neutral-200'}`}>
                                {todo.title}
                              </span>
                              <span className="text-[9.5px] font-semibold uppercase px-1 py-0.5 bg-neutral-200 dark:bg-neutral-800 text-neutral-500 rounded block w-max mt-1">
                                {todo.priority} Prio
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Quick Habit Check-Ins Panel */}
                  <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 rounded-3xl shadow-xs space-y-4">
                    <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-3">
                      <h3 className="text-sm font-bold text-neutral-800 dark:text-white flex items-center gap-1.5">
                        <Activity className="w-5 h-5 text-emerald-500" /> Quick Habit Stampers
                      </h3>
                      <button
                        id="dash-goto-calendar"
                        onClick={() => setActiveTab('calendar')}
                        className="text-[11px] font-black text-indigo-500 hover:underline"
                      >
                        Full Calendar
                      </button>
                    </div>

                    <div className="space-y-3.5">
                      {hobbies.map(hobby => {
                        const isDoneToday = hobby.history[todayDateStr] === 'Completed';
                        
                        return (
                          <div
                            id={`dash-quickcheck-${hobby.id}`}
                            key={hobby.id}
                            className="flex items-center justify-between p-2.5 bg-neutral-50 dark:bg-neutral-950/40 border border-neutral-100 dark:border-neutral-800 rounded-xl"
                          >
                            <span className="text-xs font-bold text-neutral-700 dark:text-neutral-200 flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full" style={{
                                backgroundColor: hobby.color === 'indigo' ? '#6366f1' : hobby.color === 'emerald' ? '#10b981' : hobby.color === 'amber' ? '#f59e0b' : hobby.color === 'rose' ? '#f43f5e' : '#a855f7'
                              }} />
                              {hobby.name.split(' (')[0]}
                            </span>

                            <button
                              id={`dash-quickcheck-btn-${hobby.id}`}
                              onClick={() => handleCalendarCheckIn(hobby.id, todayDateStr, isDoneToday ? 'Not Completed' : 'Completed')}
                              className={`px-3 py-1 text-[10px] font-black rounded-lg cursor-pointer ${
                                isDoneToday
                                  ? 'bg-emerald-500 text-white'
                                  : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100'
                              }`}
                            >
                              {isDoneToday ? '✓ Done' : 'Stamp'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. Planner Routing */}
            {activeTab === 'planner' && (
              <PlanManager
                plans={plans}
                onAddPlan={handleAddPlan}
                onTogglePlanCompleted={handleTogglePlanCompleted}
                onDeletePlan={handleDeletePlan}
                isDarkMode={isDarkMode}
                onShowCelebration={triggerCelebration}
                language={language}
              />
            )}

            {/* 3. Hobby Tracker Routing */}
            {activeTab === 'hobbies' && (
              <HobbyTracker
                hobbies={hobbies}
                onAddHobby={handleAddHobby}
                onDeleteHobby={handleDeleteHobby}
                onRecordDuration={handleRecordHobbyDuration}
                isDarkMode={isDarkMode}
                onShowCelebration={triggerCelebration}
                language={language}
              />
            )}

            {/* 4. Calendar Check-In Dashboard Router */}
            {activeTab === 'calendar' && (
              <CalendarView
                hobbies={hobbies}
                onToggleStatus={handleCalendarCheckIn}
                isDarkMode={isDarkMode}
                language={language}
              />
            )}

            {/* 5. Analytics & Badges Dashboard router */}
            {activeTab === 'analytics' && (
              <AnalyticsDashboard
                hobbies={hobbies}
                badges={badges}
                reviews={reviews}
                onAddReview={handleAddReview}
                isDarkMode={isDarkMode}
                onShowCelebration={triggerCelebration}
                language={language}
              />
            )}

            {/* 6. Reminders System Routing */}
            {activeTab === 'settings' && (
              <Reminders
                reminders={reminders}
                hobbies={hobbies}
                onToggleReminder={handleToggleReminder}
                onAddReminder={handleAddReminder}
                onTriggerTestAlarm={triggerSimAlarm}
                isDarkMode={isDarkMode}
                onToggleTheme={() => setIsDarkMode(!isDarkMode)}
                onResetDatabase={handleResetDatabase}
                onShowCelebration={triggerCelebration}
                language={language}
                onChangeLanguage={setLanguage}
              />
            )}
          </main>
        </div>

        {/* System bottom developer credit aligned strictly to guidelines (Understated, humble, minimal) */}
        <footer className="mt-16 pt-6 border-t border-neutral-200 dark:border-neutral-800 text-center text-[10px] text-neutral-400 dark:text-neutral-500 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <span>Sandbox Local Persistence Activated • May 2026 Mockup Frame</span>
          <span className="flex items-center gap-1">
            Build with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for English & Hobby Mastery
          </span>
        </footer>
      </div>
    </div>
  );
}
