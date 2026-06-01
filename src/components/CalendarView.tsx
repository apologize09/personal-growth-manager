import React, { useState } from 'react';
import { Hobby, HobbyCategory } from '../types';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, CheckCircle2, XCircle, Moon, Sparkles } from 'lucide-react';
import { translations, Language } from '../utils/translations';

interface CalendarViewProps {
  hobbies: Hobby[];
  onToggleStatus: (hobbyId: string, dateStr: string, status: 'Completed' | 'Not Completed' | 'Rest Day') => void;
  isDarkMode: boolean;
  language?: Language;
}

export default function CalendarView({ hobbies, onToggleStatus, isDarkMode, language = 'en' }: CalendarViewProps) {
  const t = translations[language];
  // May 2026 is the current date context
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(4); // May (0-indexed is 4)
  const [selectedHobbyId, setSelectedHobbyId] = useState<string>('all');
  const [selectedDateStr, setSelectedDateStr] = useState<string>('2026-05-27');

  const monthNames = language === 'en' ? [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ] : [
    '1月', '2月', '3月', '4月', '5月', '6月',
    '7月', '8月', '9月', '10月', '11月', '12月'
  ];

  const daysInMonthStr = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const firstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay(); // 0 is Sunday, 1 is Monday...
  };

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const daysNum = daysInMonthStr(currentYear, currentMonth);
  const startOffset = firstDayOfMonth(currentYear, currentMonth);

  // Generate date entries
  const daysArray: { dayNum: number; dateStr: string; isActive: boolean }[] = [];
  
  // Empty space for offset
  for (let i = 0; i < startOffset; i++) {
    daysArray.push({ dayNum: 0, dateStr: '', isActive: false });
  }

  // Real days
  for (let d = 1; d <= daysNum; d++) {
    const formattedMonth = String(currentMonth + 1).padStart(2, '0');
    const formattedDay = String(d).padStart(2, '0');
    const dateStr = `${currentYear}-${formattedMonth}-${formattedDay}`;
    daysArray.push({ dayNum: d, dateStr, isActive: true });
  }

  // Get combined status for a date
  const getCombinedStatus = (dateStr: string) => {
    if (selectedHobbyId !== 'all') {
      const hobby = hobbies.find(h => h.id === selectedHobbyId);
      return hobby?.history[dateStr] || undefined;
    }

    // Default: return status based on overall completion
    const statuses = hobbies.map(h => h.history[dateStr]).filter(Boolean);
    if (statuses.length === 0) return undefined;
    
    if (statuses.includes('Not Completed')) return 'Not Completed';
    if (statuses.every(s => s === 'Rest Day')) return 'Rest Day';
    if (statuses.every(s => s === 'Completed' || s === 'Rest Day')) return 'Completed';
    return 'Completed'; // Partially completed counts as completed on summary
  };

  // List of unique categories for decorative icons
  const getCategoryColor = (category: HobbyCategory) => {
    switch (category) {
      case 'English': return 'indigo';
      case 'Fitness': return 'emerald';
      case 'Reading': return 'amber';
      case 'Art': return 'rose';
      case 'Music': return 'violet';
      default: return 'gray';
    }
  };

  const selectedDateStatusMap = hobbies.reduce((acc, hobby) => {
    acc[hobby.id] = hobby.history[selectedDateStr] || 'Not Completed';
    return acc;
  }, {} as Record<string, 'Completed' | 'Not Completed' | 'Rest Day'>);

  return (
    <div id="calendar-module" className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-indigo-500" />
            {t.calendarTitle}
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            {t.calendarDesc}
          </p>
        </div>

        {/* Filter Habits */}
        <div className="flex flex-wrap gap-1.5 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-xl max-w-lg">
          <button
            id="filter-all-hobbies"
            onClick={() => setSelectedHobbyId('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              selectedHobbyId === 'all'
                ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-xs'
                : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
            }`}
          >
            {language === 'en' ? 'All Tracks' : '所有自律习惯'}
          </button>
          {hobbies.map(hobby => (
            <button
              id={`filter-hobby-${hobby.id}`}
              key={hobby.id}
              onClick={() => setSelectedHobbyId(hobby.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                selectedHobbyId === hobby.id
                  ? 'bg-indigo-500 text-white shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full bg-current`} style={{ 
                color: hobby.color === 'indigo' ? '#6366f1' : hobby.color === 'emerald' ? '#10b981' : hobby.color === 'amber' ? '#f59e0b' : hobby.color === 'rose' ? '#f43f5e' : '#a855f7' 
              }} />
              {hobby.name.split(' (')[0].split(' &')[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Core Card */}
        <div className="lg:col-span-2 bg-white dark:bg-neutral-900 rounded-3xl border border-neutral-100 dark:border-neutral-800 shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-neutral-800 dark:text-white">
              {monthNames[currentMonth]} {currentYear}
            </h3>
            <div className="flex gap-1.5">
              <button
                id="prev-month-btn"
                onClick={handlePrevMonth}
                className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300 transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                id="next-month-btn"
                onClick={handleNextMonth}
                className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300 transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Days Label Header */}
          <div className="grid grid-cols-7 text-center text-xs font-bold text-neutral-400 dark:text-neutral-500 mb-2">
            <div>{language === 'en' ? 'SUN' : '周日'}</div>
            <div>{language === 'en' ? 'MON' : '周一'}</div>
            <div>{language === 'en' ? 'TUE' : '周二'}</div>
            <div>{language === 'en' ? 'WED' : '周三'}</div>
            <div>{language === 'en' ? 'THU' : '周四'}</div>
            <div>{language === 'en' ? 'FRI' : '周五'}</div>
            <div>{language === 'en' ? 'SAT' : '周六'}</div>
          </div>

          {/* Grid Body */}
          <div className="grid grid-cols-7 gap-1.5 md:gap-2 text-center">
            {daysArray.map((cell, idx) => {
              if (!cell.isActive) {
                return (
                  <div key={`offset-${idx}`} className="aspect-square bg-transparent rounded-xl" />
                );
              }

              const status = getCombinedStatus(cell.dateStr);
              const isSelected = selectedDateStr === cell.dateStr;
              const isToday = cell.dateStr === '2026-05-27'; // Set to context date

              // Visual variants base on status
              let statusClasses = 'bg-neutral-50 dark:bg-neutral-800/40 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800';
              let dotColor = '';

              if (status === 'Completed') {
                statusClasses = 'bg-emerald-50 dark:bg-emerald-950/45 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900 border border-emerald-100 dark:border-emerald-900/60';
                dotColor = 'bg-emerald-500';
              } else if (status === 'Not Completed') {
                statusClasses = 'bg-neutral-100 dark:bg-neutral-900 text-neutral-400 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-800 border-dashed border border-neutral-200 dark:border-neutral-800';
                dotColor = 'bg-neutral-400';
              } else if (status === 'Rest Day') {
                statusClasses = 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-100/60 dark:border-indigo-900/60';
                dotColor = 'bg-indigo-500';
              }

              if (isSelected) {
                statusClasses = 'ring-2 ring-indigo-500 dark:ring-offset-neutral-900 ring-offset-2 ' + statusClasses;
              }

              return (
                <button
                  id={`day-cell-${cell.dateStr}`}
                  key={cell.dateStr}
                  onClick={() => setSelectedDateStr(cell.dateStr)}
                  className={`aspect-square rounded-2xl flex flex-col items-center justify-between p-1.5 md:p-2.5 transition-all text-sm font-semibold relative cursor-pointer ${statusClasses}`}
                >
                  <span className={`${isToday ? 'bg-indigo-500 text-white w-5 h-5 flex items-center justify-center rounded-full text-[11px] font-bold shadow-xs' : ''}`}>
                    {cell.dayNum}
                  </span>
                  
                  {/* Status indicator dot/pill */}
                  {status ? (
                    <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-transparent" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-4 mt-6 pt-5 border-t border-neutral-100 dark:border-neutral-800 text-xs font-semibold text-neutral-500 dark:text-neutral-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-md bg-emerald-500" /> {language === 'en' ? 'Completed' : '已打卡完成'}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-md bg-neutral-400 dark:bg-neutral-600" /> {language === 'en' ? 'Not Tracked / Incomplete' : '未打卡 / 未完成'}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-md bg-indigo-500" /> {language === 'en' ? 'Planned Rest Day' : '计划休息日'}
            </span>
            <span className="ml-auto text-neutral-400">
              {language === 'en' ? '*Showing May 2026 Sandbox' : '*显示2026年5月沙盒数据'}
            </span>
          </div>
        </div>

        {/* Selected Date Log Actions (Right side panel) */}
        <div className="bg-neutral-50 dark:bg-neutral-950 rounded-3xl border border-neutral-100 dark:border-neutral-800 p-6 flex flex-col justify-between">
          <div>
            <div className="border-b border-neutral-200 dark:border-neutral-800 pb-4 mb-4">
              <div className="text-xs font-medium text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
                {language === 'en' ? 'Log Details' : '签到明细调整'}
              </div>
              <h4 className="text-lg font-extrabold text-neutral-800 dark:text-white tracking-tight">
                {selectedDateStr === '2026-05-27' 
                  ? (language === 'en' ? 'Today (May 27)' : '今天 (5月27日)') 
                  : selectedDateStr === '2026-05-26' 
                    ? (language === 'en' ? 'Yesterday (May 26)' : '昨天 (5月26日)') 
                    : selectedDateStr}
              </h4>
            </div>

            <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-4 font-normal leading-relaxed">
              {language === 'en' 
                ? 'Tap any status pill next to the project below to manually stamp your progress or adjust rest days for this target date.' 
                : '直接点击下方任意项目右侧的状态按钮，即可快捷补签进度，或者针对目标日期声明休息日免战权。'}
            </p>

            <div className="space-y-4">
              {hobbies.map(hobby => {
                const currentStatus = selectedDateStatusMap[hobby.id];
                const isEnglish = hobby.category === 'English';

                return (
                  <div
                    id={`log-item-${hobby.id}`}
                    key={hobby.id}
                    className="p-3 bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-2xl flex flex-col gap-2.5 shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full" style={{
                          backgroundColor: hobby.color === 'indigo' ? '#6366f1' : hobby.color === 'emerald' ? '#10b981' : hobby.color === 'amber' ? '#f59e0b' : hobby.color === 'rose' ? '#f43f5e' : '#a855f7'
                        }} />
                        {hobby.name.split(' (')[0]}
                      </span>
                      {isEnglish && (
                        <span className="px-1.5 py-0.5 bg-indigo-50 dark:bg-indigo-950/50 text-[10px] text-indigo-600 dark:text-indigo-400 font-extrabold rounded">
                          {language === 'en' ? 'Priority Lang' : '核心语言项'}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-1">
                      <button
                        id={`btn-complete-${hobby.id}`}
                        onClick={() => onToggleStatus(hobby.id, selectedDateStr, 'Completed')}
                        className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all text-center border cursor-pointer ${
                          currentStatus === 'Completed'
                            ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm'
                            : 'bg-neutral-50 dark:bg-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-700 border-transparent text-neutral-600 dark:text-neutral-300'
                        }`}
                      >
                        {language === 'en' ? 'Check-in' : '已完成'}
                      </button>
                      <button
                        id={`btn-incomplete-${hobby.id}`}
                        onClick={() => onToggleStatus(hobby.id, selectedDateStr, 'Not Completed')}
                        className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all text-center border cursor-pointer ${
                          currentStatus === 'Not Completed'
                            ? 'bg-neutral-400 border-neutral-400 text-white shadow-sm'
                            : 'bg-neutral-50 dark:bg-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-700 border-transparent text-neutral-600 dark:text-neutral-300'
                        }`}
                      >
                        {language === 'en' ? 'Incomplete' : '未完成'}
                      </button>
                      <button
                        id={`btn-rest-${hobby.id}`}
                        onClick={() => onToggleStatus(hobby.id, selectedDateStr, 'Rest Day')}
                        className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all text-center border cursor-pointer ${
                          currentStatus === 'Rest Day'
                            ? 'bg-indigo-500 border-indigo-500 text-white shadow-sm'
                            : 'bg-neutral-50 dark:bg-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-700 border-transparent text-neutral-600 dark:text-neutral-300'
                        }`}
                      >
                        {language === 'en' ? 'Rest Day' : '休息日'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-neutral-200 dark:border-neutral-800 bg-indigo-50/50 dark:bg-indigo-950/20 p-3 rounded-2xl flex items-start gap-2.5">
            <Sparkles className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
            <div className="text-[11px] text-neutral-600 dark:text-neutral-400 font-medium leading-relaxed">
              <span className="font-bold text-neutral-800 dark:text-neutral-200 block mb-0.5">
                {language === 'en' ? 'iOS Growth Principle' : 'iOS 自发型成长法门'}
              </span>
              {language === 'en' 
                ? 'Consistency breeds identity. Checking rest days stops your streaks from breaking when recovering!' 
                : '行为塑造习惯，习惯固化身份。在突发虚弱或出差调整时将其声明为休息日，可以科学保留你宝贵的连胜不熄灭！'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
