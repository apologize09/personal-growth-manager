import React, { useState, useEffect } from 'react';
import { Hobby, HobbyCategory } from '../types';
import { PlusCircle, Play, Pause, RotateCcw, Timer, Award, Star, ListFilter, Trash2 } from 'lucide-react';
import { translations } from '../utils/translations';

interface HobbyTrackerProps {
  hobbies: Hobby[];
  onAddHobby: (name: string, category: HobbyCategory, targetMinutes: number, color: string) => void;
  onDeleteHobby: (id: string) => void;
  onRecordDuration: (hobbyId: string, minutes: number) => void;
  isDarkMode: boolean;
  onShowCelebration: (message: string) => void;
  language: 'en' | 'zh';
}

export default function HobbyTracker({
  hobbies,
  onAddHobby,
  onDeleteHobby,
  onRecordDuration,
  isDarkMode,
  onShowCelebration,
  language
}: HobbyTrackerProps) {
  const t = translations[language];
  // Adding state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newHobbyName, setNewHobbyName] = useState('');
  const [newHobbyCategory, setNewHobbyCategory] = useState<HobbyCategory>('English');
  const [newHobbyTarget, setNewHobbyTarget] = useState(30);
  const [newHobbyColor, setNewHobbyColor] = useState('indigo');

  // Interactive Stopwatch session tracker state
  const [activeTimerHobbyId, setActiveTimerHobbyId] = useState<string | null>(null);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);

  // Quick manual input
  const [manualMinutes, setManualMinutes] = useState<Record<string, number>>({});

  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && activeTimerHobbyId) {
      interval = setInterval(() => {
        setTimerSeconds(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, activeTimerHobbyId]);

  const startStopwatch = (id: string) => {
    if (activeTimerHobbyId && activeTimerHobbyId !== id && isTimerRunning) {
      if (!confirm(language === 'en' ? 'You have an active session running on another habit. Stop and switch?' : '您当前已经有一个专注计时在后台进行中，要停止并切换为新项目吗？')) {
        return;
      }
    }
    setActiveTimerHobbyId(id);
    setIsTimerRunning(true);
  };

  const pauseStopwatch = () => {
    setIsTimerRunning(false);
  };

  const resetStopwatch = () => {
    setTimerSeconds(0);
    setIsTimerRunning(false);
  };

  const saveStopwatchSession = (hobbyId: string) => {
    const minsRounded = Math.max(1, Math.round(timerSeconds / 60));
    onRecordDuration(hobbyId, minsRounded);
    onShowCelebration(
      language === 'en'
        ? `Recorded a dynamic ${minsRounded}-min session for ${hobbies.find(h => h.id === hobbyId)?.name}! Excellent performance!`
        : `成功为「${hobbies.find(h => h.id === hobbyId)?.name}」极速记录了 ${minsRounded} 分钟专注时长！坚持真棒！`
    );
    // Cleanup
    setActiveTimerHobbyId(null);
    setIsTimerRunning(false);
    setTimerSeconds(0);
  };

  const handleCreateHobby = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHobbyName.trim()) return;
    onAddHobby(newHobbyName, newHobbyCategory, newHobbyTarget, newHobbyColor);
    // reset form
    setNewHobbyName('');
    setNewHobbyTarget(30);
    setShowAddForm(false);
    onShowCelebration(
      language === 'en'
        ? `Project "${newHobbyName}" established successfully! Make it a daily standard.`
        : `自律项目「${newHobbyName}」已成功创建并初始化！让它成为每天的自律标准。`
    );
  };

  const colorsList = [
    { name: 'Indigo', value: 'indigo' },
    { name: 'Emerald', value: 'emerald' },
    { name: 'Amber', value: 'amber' },
    { name: 'Rose', value: 'rose' },
    { name: 'Violet', value: 'violet' }
  ];

  const categories: HobbyCategory[] = ['English', 'Reading', 'Fitness', 'Art', 'Music', 'Other'];

  const getCategoryName = (c: HobbyCategory) => {
    if (language === 'en') return c;
    switch (c) {
      case 'English': return '英语学练';
      case 'Reading': return '日常阅读';
      case 'Fitness': return '硬核健身';
      case 'Art': return '创意绘画';
      case 'Music': return '器乐演奏';
      case 'Other': return '其他自律';
      default: return c;
    }
  };

  const getHobbyColorCode = (colorName: string) => {
    switch (colorName) {
      case 'indigo': return 'bg-indigo-500 border-indigo-600';
      case 'emerald': return 'bg-emerald-500 border-emerald-600';
      case 'amber': return 'bg-amber-500 border-amber-600';
      case 'rose': return 'bg-rose-500 border-rose-600';
      case 'violet': return 'bg-violet-500 border-violet-600';
      default: return 'bg-neutral-500 border-neutral-600';
    }
  };

  const getHobbyColorText = (colorName: string) => {
    switch (colorName) {
      case 'indigo': return 'text-indigo-600 dark:text-indigo-400';
      case 'emerald': return 'text-emerald-600 dark:text-emerald-400';
      case 'amber': return 'text-amber-600 dark:text-amber-400';
      case 'rose': return 'text-rose-600 dark:text-rose-400';
      case 'violet': return 'text-violet-600 dark:text-violet-400';
      default: return 'text-neutral-600 dark:text-neutral-400';
    }
  };

  const formatTimerTime = (totalSec: number) => {
    const hours = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return `${hours > 0 ? String(hours).padStart(2, '0') + ':' : ''}${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div id="hobbies-module" className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white flex items-center gap-2">
            <Timer className="w-6 h-6 text-emerald-500" />
            {t.hobbiesTitle}
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            {t.hobbiesDesc}
          </p>
        </div>

        <button
          id="add-hobby-trigger"
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 self-start cursor-pointer shadow-xs"
        >
          <PlusCircle className="w-4 h-4" />
          {showAddForm 
            ? (language === 'en' ? 'Close Setup' : '关闭配置') 
            : (language === 'en' ? 'Add New Tracker' : '定制自律习惯')}
        </button>
      </div>

      {/* Add Hobby Form */}
      {showAddForm && (
        <form
          id="hobby-creation-form"
          onSubmit={handleCreateHobby}
          className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 shadow-sm transition-all"
        >
          <h3 className="text-base font-bold text-neutral-800 dark:text-white mb-4">
            {language === 'en' ? 'Setup New Learning / Hobby Project' : '配置全新专注与习惯打卡卡片'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            {/* Project Name */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase font-bold text-neutral-400 dark:text-neutral-500">
                {language === 'en' ? 'Project Name' : '习惯/专注计划项目名称'}
              </label>
              <input
                id="new-hobby-name-input"
                type="text"
                placeholder={language === 'en' ? 'e.g. TOEFL Listening shadowing...' : '例如：背诵高考词汇50个...'}
                value={newHobbyName}
                onChange={e => setNewHobbyName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-800 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Category selection */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase font-bold text-neutral-400 dark:text-neutral-500">
                {language === 'en' ? 'Category Placement' : '所属自律大分类'}
              </label>
              <select
                id="new-hobby-category-select"
                value={newHobbyCategory}
                onChange={e => setNewHobbyCategory(e.target.value as HobbyCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-800 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {categories.map(c => (
                  <option key={c} value={c}>{getCategoryName(c)}</option>
                ))}
              </select>
            </div>

            {/* Daily target in mins */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase font-bold text-neutral-400 dark:text-neutral-500">
                {language === 'en' ? 'Daily Goal (Minutes)' : '每日挑战底线 (分钟)'}
              </label>
              <input
                id="new-hobby-target-input"
                type="number"
                min="5"
                max="300"
                value={newHobbyTarget}
                onChange={e => setNewHobbyTarget(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-800 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Theme color */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase font-bold text-neutral-400 dark:text-neutral-500">
                {language === 'en' ? 'Accent Theme' : '卡片渲染配色'}
              </label>
              <div className="flex gap-2 py-2">
                {colorsList.map(item => (
                  <button
                    id={`color-picker-${item.value}`}
                    type="button"
                    key={item.value}
                    onClick={() => setNewHobbyColor(item.value)}
                    className={`w-6 h-6 rounded-full ${
                      item.value === 'indigo' ? 'bg-indigo-500' :
                      item.value === 'emerald' ? 'bg-emerald-500' :
                      item.value === 'amber' ? 'bg-amber-500' :
                      item.value === 'rose' ? 'bg-rose-500' : 'bg-violet-500'
                    } ring-offset-2 dark:ring-offset-neutral-900 transition-all ${
                      newHobbyColor === item.value ? 'ring-2 ring-indigo-500 scale-110 shadow-sm' : 'opacity-70'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2.5">
            <button
              id="cancel-add-hobby"
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 border border-neutral-200 dark:border-neutral-800 rounded-xl text-xs font-semibold hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-500 dark:text-neutral-400 cursor-pointer"
            >
              {language === 'en' ? 'Cancel' : '放弃'}
            </button>
            <button
              id="confirm-add-hobby-submit"
              type="submit"
              className="px-5 py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl cursor-pointer"
            >
              {language === 'en' ? 'Construct Project' : '确认创建'}
            </button>
          </div>
        </form>
      )}

      {/* Active Timer Dashboard Overlay if active */}
      {activeTimerHobbyId && (
        <div id="live-timer-panel" className="bg-neutral-950 text-white rounded-3xl p-5 border border-neutral-800 flex flex-col md:flex-row items-center justify-between gap-4 shadow-md animate-pulse">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-red-500/10 text-red-500 rounded-2xl">
              <Timer className="w-6 h-6 animate-spin" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-extrabold text-neutral-500 tracking-wider">
                {language === 'en' ? 'Live Focus Session' : '沉浸专注进行中'}
              </span>
              <h4 className="text-sm font-bold truncate max-w-sm">
                {hobbies.find(h => h.id === activeTimerHobbyId)?.name}
              </h4>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-3xl font-extrabold font-mono text-emerald-400">
              {formatTimerTime(timerSeconds)}
            </div>

            <div className="flex items-center gap-2">
              {isTimerRunning ? (
                <button
                  id="timer-pause-btn"
                  onClick={pauseStopwatch}
                  className="p-2 bg-neutral-800 hover:bg-neutral-700 rounded-xl text-amber-400 cursor-pointer"
                  title={language === 'en' ? 'Pause Tracker' : '暂停计时'}
                >
                  <Pause className="w-5 h-5" />
                </button>
              ) : (
                <button
                  id="timer-resume-btn"
                  onClick={() => setIsTimerRunning(true)}
                  className="p-2 bg-neutral-800 hover:bg-neutral-700 rounded-xl text-emerald-400 cursor-pointer"
                  title={language === 'en' ? 'Resume Tracker' : '恢复计时'}
                >
                  <Play className="w-5 h-5" />
                </button>
              )}

              <button
                id="timer-reset-btn"
                onClick={resetStopwatch}
                className="p-2 bg-neutral-800 hover:bg-neutral-750 rounded-xl text-neutral-400 cursor-pointer"
                title={language === 'en' ? 'Reset stopwatch' : '重置计时'}
              >
                <RotateCcw className="w-5 h-5" />
              </button>

              <button
                id="timer-save-btn"
                onClick={() => saveStopwatchSession(activeTimerHobbyId)}
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs rounded-xl cursor-pointer"
              >
                {language === 'en' ? 'Log Session' : '打卡归档'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hobbies Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {hobbies.map(hobby => {
          const isEnglish = hobby.category === 'English';
          const monthlySum = Object.values(hobby.durations).reduce((sum, curr) => sum + curr, 0);
          const inputVal = manualMinutes[hobby.id] || '';

          return (
            <div
              id={`hobby-card-${hobby.id}`}
              key={hobby.id}
              className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 p-6 rounded-3xl shadow-sm hover:shadow-xs transition-all relative flex flex-col justify-between group"
            >
              {/* Card Header */}
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <span className="px-2 py-0.5 bg-neutral-100 dark:bg-neutral-800 text-[10px] font-bold text-neutral-500 dark:text-neutral-400 rounded-md">
                      {getCategoryName(hobby.category)}
                    </span>
                    <h3 className="text-base font-bold text-neutral-800 dark:text-white mt-1.5 leading-tight">
                      {hobby.name}
                    </h3>
                  </div>

                  {/* Delete button (only show for generated hobbies, or all to allow customization) */}
                  <button
                    id={`delete-hobby-${hobby.id}`}
                    onClick={() => {
                      if (confirm(
                        language === 'en'
                          ? `Are you absolutely sure you want to delete "${hobby.name}"? This removes history maps.`
                          : `您确定要彻底删除自主项目「${hobby.name}」吗？移除项目将会清空对应的历史打卡和计时记录。`
                      )) {
                        onDeleteHobby(hobby.id);
                      }
                    }}
                    className="p-1 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-500 dark:text-rose-400 transition-all cursor-pointer"
                    title="Delete Tracker"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Statistics panel */}
                <div className="grid grid-cols-3 gap-3 my-4 bg-neutral-50 dark:bg-neutral-950/60 p-3.5 rounded-2xl border border-neutral-100 dark:border-neutral-800">
                  <div className="text-center border-r border-neutral-200 dark:border-neutral-800">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase block tracking-wider">
                      {language === 'en' ? 'Daily Goal' : '每日目标'}
                    </span>
                    <span className="text-sm font-extrabold text-neutral-700 dark:text-neutral-200">
                      {hobby.targetMinutes}{language === 'en' ? 'm' : '分钟'}
                    </span>
                  </div>

                  <div className="text-center border-r border-neutral-200 dark:border-neutral-800">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase block tracking-wider">
                      {language === 'en' ? 'Streak 🔥' : '连续胜轨 🔥'}
                    </span>
                    <span className="text-sm font-extrabold text-indigo-600 dark:text-indigo-400">
                      {hobby.streak} {language === 'en' ? 'days' : '天'}
                    </span>
                  </div>

                  <div className="text-center">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase block tracking-wider">
                      {language === 'en' ? 'Accumulated' : '累计时长'}
                    </span>
                    <span className="text-sm font-extrabold text-neutral-700 dark:text-neutral-200 truncate block">
                      {hobby.totalDuration}{language === 'en' ? 'm' : '分钟'}
                    </span>
                  </div>
                </div>

                {isEnglish && (
                  <div className="p-2 mb-4 bg-indigo-50/60 dark:bg-indigo-950/20 rounded-xl border border-indigo-100/45 dark:border-indigo-900/10 text-xs text-indigo-700 dark:text-indigo-300 font-medium">
                    📖 <strong>{language === 'en' ? 'IELTS Boost Tips:' : '雅思学练锦囊:'}</strong> {language === 'en' ? 'Completing your 45m today unlocks speech simulation pathways!' : '今天练习背单词即口语练习满45分钟，即可开启高分备考擬真对话模块！'}
                  </div>
                )}
              </div>

              {/* Action row */}
              <div className="border-t border-neutral-200 dark:border-neutral-800 pt-4 mt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                {/* Manual minutes Logger */}
                <div className="flex items-center gap-2">
                  <input
                    id={`manual-input-${hobby.id}`}
                    type="number"
                    placeholder={language === 'en' ? 'Min' : '分钟'}
                    min="1"
                    max="600"
                    value={inputVal}
                    onChange={e => setManualMinutes(prev => ({ ...prev, [hobby.id]: Number(e.target.value) }))}
                    className="w-16 px-2.5 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-800 dark:text-white text-xs text-center font-bold focus:outline-none"
                  />
                  <button
                    id={`log-manual-btn-${hobby.id}`}
                    onClick={() => {
                      const mins = manualMinutes[hobby.id];
                      if (!mins || mins <= 0) return;
                      onRecordDuration(hobby.id, mins);
                      onShowCelebration(
                        language === 'en'
                          ? `Logged ${mins} minutes for "${hobby.name}". Streak secured!`
                          : `手动为自律项「${hobby.name}」录入 ${mins} 分钟专注！今日打卡完成！`
                      );
                      setManualMinutes(prev => ({ ...prev, [hobby.id]: 0 }));
                    }}
                    className="px-3 py-1.5 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-250 text-xs font-bold rounded-xl cursor-pointer"
                  >
                    {language === 'en' ? 'Add Log' : '快速补录'}
                  </button>
                </div>

                {/* Instant timer launch */}
                <button
                  id={`launch-timer-${hobby.id}`}
                  onClick={() => startStopwatch(hobby.id)}
                  className={`px-3 py-2 ${
                    activeTimerHobbyId === hobby.id
                      ? 'bg-neutral-300 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                      : 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:hover:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400'
                  } font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer`}
                >
                  <Play className="w-3.5 h-3.5" />
                  {language === 'en' ? 'Live Timer' : '深度专注计时'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
