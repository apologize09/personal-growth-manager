import React, { useState } from 'react';
import { Hobby, Badge, UserReview } from '../types';
import { Award, TrendingUp, Sparkles, BookOpen, Calendar, ChevronRight, MessageSquareCode, Landmark } from 'lucide-react';
import { translations, Language } from '../utils/translations';

interface AnalyticsDashboardProps {
  hobbies: Hobby[];
  badges: Badge[];
  reviews: UserReview[];
  onAddReview: (type: 'Weekly' | 'Monthly', periodLabel: string, highlights: string[], reflectionText: string, growthScore: number) => void;
  isDarkMode: boolean;
  onShowCelebration: (msg: string) => void;
  language?: Language;
}

const getTranslatedBadge = (badge: Badge, language: Language) => {
  if (language === 'en') return { title: badge.title, description: badge.description, condition: badge.condition };
  switch (badge.id) {
    case 'badge-1':
      return {
        title: '迈出首步',
        description: '首次完成任意自律学练或目标习惯的打卡签到',
        condition: '完成 1 次习惯打卡签到'
      };
    case 'badge-2':
      return {
        title: '外语潜心学者',
        description: '在英语（听说词汇）学练中达成 5 天连续胜轨',
        condition: '连续 5 天保持英语学练连胜'
      };
    case 'badge-3':
      return {
        title: '自律进阶之魂',
        description: '连续 10 天坚持每日深度阅读科技与文学著作',
        condition: '10 天连续阅读胜轨'
      };
    case 'badge-4':
      return {
        title: '奥林匹斯之志',
        description: '记录硬核体能与增肌塑形健身累计时数达 300 分钟',
        condition: '健身累计专注 300 分钟'
      };
    case 'badge-5':
      return {
        title: '完美制胜周',
        description: '在一周以内，确保所有的规划目标全部 100% 达成',
        condition: '全额完成自律周规划中所有努力项'
      };
    case 'badge-6':
      return {
        title: '宏图规划大师',
        description: '在一张 5 年长期宏伟愿景图谱上设定 2 个以上的关键目标并使之处于活跃进度中',
        condition: '在 5 年宏伟规划中制定 2 个以上的活跃努力项目'
      };
    default:
      return { title: badge.title, description: badge.description, condition: badge.condition };
  }
};

export default function AnalyticsDashboard({
  hobbies,
  badges,
  reviews,
  onAddReview,
  isDarkMode,
  onShowCelebration,
  language = 'en'
}: AnalyticsDashboardProps) {
  const t = translations[language];
  const [activeSubTab, setActiveSubTab] = useState<'charts' | 'badges' | 'reviews'>('charts');

  // New review form state
  const [showAddReview, setShowAddReview] = useState(false);
  const [reviewType, setReviewType] = useState<'Weekly' | 'Monthly'>('Weekly');
  const [reviewPeriod, setReviewPeriod] = useState('Week 22, 2026');
  const [reviewHighlightInput, setReviewHighlightInput] = useState('');
  const [reviewHighlightsList, setReviewHighlightsList] = useState<string[]>([]);
  const [reviewReflection, setReviewReflection] = useState('');
  const [reviewGrowthScore, setReviewGrowthScore] = useState(85);

  const handleAddHighlight = () => {
    if (!reviewHighlightInput.trim()) return;
    setReviewHighlightsList([...reviewHighlightsList, reviewHighlightInput.trim()]);
    setReviewHighlightInput('');
  };

  const handleRemoveHighlight = (idx: number) => {
    setReviewHighlightsList(reviewHighlightsList.filter((_, i) => i !== idx));
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewReflection.trim() || !reviewPeriod.trim()) return;
    
    // Fallback default highlights
    const list = reviewHighlightsList.length > 0 ? reviewHighlightsList : [
      'Maintained consistent vocabulary checking sprints.',
      'Secured solid active streak days across tracking indexes.'
    ];

    onAddReview(reviewType, reviewPeriod, list, reviewReflection, reviewGrowthScore);

    // reset
    setReviewPeriod('');
    setReviewReflection('');
    setReviewHighlightsList([]);
    setShowAddReview(false);
    onShowCelebration(`Periodic ${reviewType} Goal Review submitted successfully! Review regularly to align goals.`);
  };

  // Process data for last 7 days chart
  // Dynamically retrieve date strings for past 7 days: [today - 6, ..., today]
  const last7Days = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date('2026-05-27T01:44:10Z');
    d.setDate(d.getDate() - (6 - idx));
    return d.toISOString().split('T')[0];
  });

  const getDayLabel = (dateStr: string) => {
    const d = new Date(dateStr);
    const options: Intl.DateTimeFormatOptions = { weekday: 'short' };
    const label = d.toLocaleDateString('en-US', options).slice(0, 3);
    if (language === 'zh') {
      const map: Record<string, string> = {
        'Sun': '周日', 'Mon': '周一', 'Tue': '周二', 'Wed': '周三', 'Thu': '周四', 'Fri': '周五', 'Sat': '周六'
      };
      return map[label] || label;
    }
    return label;
  };

  // Get cumulative tracked minutes per day
  const dailyDurations = last7Days.map(dateStr => {
    const totalMinutes = hobbies.reduce((sum, h) => {
      return sum + (h.durations[dateStr] || 0);
    }, 0);
    return {
      dateStr,
      label: getDayLabel(dateStr),
      minutes: totalMinutes
    };
  });

  const maxMinutes = Math.max(...dailyDurations.map(d => d.minutes), 30);

  // Compute total unlocked badges
  const unlockedCount = badges.filter(b => b.unlockedAt).length;

  // Process English-specific completion stats
  const englishHobby = hobbies.find(h => h.category === 'English');
  const englishHistory = englishHobby ? Object.values(englishHobby.history) : [];
  const englishCompletedCount = englishHistory.filter(s => s === 'Completed').length;
  const englishTotalRecordable = englishHistory.length || 1;
  const englishCompleteRate = Math.round((englishCompletedCount / englishTotalRecordable) * 105); // Simulated visual rate

  return (
    <div id="analytics-module" className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-indigo-500" />
            {t.statsTitle}
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            {t.statsDesc}
          </p>
        </div>

        {/* Analytics Mode Tabs */}
        <div className="flex bg-neutral-100 dark:bg-neutral-800 p-1 rounded-xl self-start">
          <button
            id="subtab-charts"
            onClick={() => setActiveSubTab('charts')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeSubTab === 'charts'
                ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-xs'
                : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
            }`}
          >
            {language === 'en' ? 'Schedules & Stats' : '规划与统计分析'}
          </button>
          
          <button
            id="subtab-badges"
            onClick={() => setActiveSubTab('badges')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeSubTab === 'badges'
                ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-xs'
                : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
            }`}
          >
            {language === 'en' ? `Achievements (${unlockedCount}/${badges.length})` : `荣誉勋章 (${unlockedCount}/${badges.length})`}
          </button>

          <button
            id="subtab-reviews"
            onClick={() => setActiveSubTab('reviews')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeSubTab === 'reviews'
                ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-xs'
                : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
            }`}
          >
            {language === 'en' ? 'Periodic Reviews' : '成长复盘日志'}
          </button>
        </div>
      </div>

      {activeSubTab === 'charts' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Highlight Cards */}
          <div className="md:col-span-1 space-y-4">
            {/* Total tracked minutes */}
            <div className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-3xl p-5 shadow-xs flex items-center gap-4">
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-2xl shrink-0">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] text-neutral-400 dark:text-neutral-500 uppercase font-extrabold tracking-wider">
                  {language === 'en' ? 'Cumulated Practice' : '累计自律计时'}
                </span>
                <span className="text-xl font-black block text-neutral-800 dark:text-white mt-0.5">
                  {hobbies.reduce((sum, h) => sum + h.totalDuration, 0)} <span className="text-xs font-medium text-neutral-500">{language === 'en' ? 'minutes' : '分钟'}</span>
                </span>
              </div>
            </div>

            {/* English completion rate card */}
            <div className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-3xl p-5 shadow-xs flex items-center gap-4">
              <div className="p-3 bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 rounded-2xl shrink-0">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] text-neutral-400 dark:text-neutral-500 uppercase font-extrabold tracking-wider">
                  {language === 'en' ? 'English Completion' : '英语坚持度'}
                </span>
                <span className="text-xl font-black block text-neutral-800 dark:text-white mt-0.5">
                  {englishCompleteRate}% <span className="text-xs font-medium text-neutral-500">{language === 'en' ? 'efficiency' : '学练能效'}</span>
                </span>
              </div>
            </div>

            {/* Overall consistency rate */}
            <div className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-3xl p-[22px] shadow-xs">
              <h4 className="text-xs font-extrabold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider mb-3">
                {language === 'en' ? 'Current Tracker Streaks' : '自律习惯胜轨连胜中'}
              </h4>
              <div className="space-y-3">
                {hobbies.map(h => (
                  <div key={h.id} className="flex items-center justify-between text-xs">
                    <span className="font-bold text-neutral-700 dark:text-neutral-350 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full" style={{
                        backgroundColor: h.color === 'indigo' ? '#6366f1' : h.color === 'emerald' ? '#10b981' : h.color === 'amber' ? '#f59e0b' : h.color === 'rose' ? '#f43f5e' : '#a855f7'
                      }} />
                      {h.name.split(' (')[0].split(' &')[0]}
                    </span>
                    <span className="font-extrabold text-indigo-600 dark:text-indigo-400">
                      {h.streak} {language === 'en' ? 'Days' : '天'} 🔥
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* SVG Bar Chart Last 7 Days */}
          <div className="md:col-span-2 bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-3xl p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="text-base font-bold text-neutral-800 dark:text-white">
                    {language === 'en' ? 'Activity Intensity (Last 7 Days)' : '自律打卡波谱 (最近7天)'}
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {language === 'en' ? 'Total aggregated minutes recorded across active English and hobby schedules' : '各项英语学练、每日爱好及自习时间在过去7天的累计量化分布：'}
                  </p>
                </div>
                <span className="text-xs font-bold text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-full flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" /> {language === 'en' ? 'Normal range' : '健康发展态势'}
                </span>
              </div>

              {/* Graphic container */}
              <div className="w-full pt-4 mt-2">
                {/* SVG Bar Chart */}
                <div className="h-48 w-full flex items-end justify-between gap-2.5 md:gap-4 px-2 select-none">
                  {dailyDurations.map((item, index) => {
                    const percentHeight = Math.max(10, Math.min(100, (item.minutes / maxMinutes) * 100));
                    const isToday = index === 6;

                    return (
                      <div key={item.dateStr} className="flex-1 flex flex-col items-center gap-2 group cursor-pointer h-full justify-end">
                        {/* Tooltip value */}
                        <div className="opacity-0 group-hover:opacity-105 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-[10px] font-black py-1 px-2 rounded-lg pointer-events-none transition-all duration-200 transform -translate-y-2 text-center absolute shrink-0">
                          {item.minutes} {language === 'en' ? 'min' : '分钟'}
                        </div>

                        {/* Animated Visual Bar */}
                        <div
                          className={`w-full rounded-t-xl transition-all duration-500 origin-bottom ${
                            isToday
                              ? 'bg-indigo-500 shadow-sm shadow-indigo-500/30'
                              : 'bg-neutral-200 dark:bg-neutral-800 group-hover:bg-indigo-400 dark:group-hover:bg-indigo-600'
                          }`}
                          style={{ height: `${percentHeight}%` }}
                        />

                        {/* Timeline Day label */}
                        <span className={`text-[10px] font-extrabold ${isToday ? 'text-indigo-600 dark:text-indigo-400' : 'text-neutral-400 dark:text-neutral-500'}`}>
                          {item.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="border-t border-neutral-100 dark:border-neutral-800 mt-4 pt-3 text-xs text-neutral-500 dark:text-neutral-400 flex justify-between">
              <span>{language === 'en' ? '*Last calculated date target: May 27, 2026' : '*最新统计快照：2026年5月27日'}</span>
              <span className="font-bold text-neutral-700 dark:text-neutral-300">{language === 'en' ? 'Continuous Logging Enabled' : '连续坚持引擎运行中'}</span>
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'badges' && (
        <div className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-3xl p-6 shadow-xs">
          <div className="mb-6">
            <h3 className="text-base font-bold text-neutral-800 dark:text-white">
              {language === 'en' ? 'Personal Growth Achievements' : '自律成就荣誉殿堂'}
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {language === 'en' 
                ? 'Each badge unlocks naturally based on your habit consistency and target milestone markers.' 
                : '通过每日英语练习、自律项目坚持打卡和长期目标里程碑解锁，自然解锁专属荣誉。'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {badges.map(badge => {
              const isUnlocked = !!badge.unlockedAt;
              const localBadge = getTranslatedBadge(badge, language);

              return (
                <div
                  id={`badge-card-${badge.id}`}
                  key={badge.id}
                  className={`border p-4 rounded-2xl transition-all duration-350 flex items-start gap-3.5 relative ${
                    isUnlocked
                      ? 'bg-indigo-50/20 dark:bg-indigo-950/15 border-indigo-100/50 dark:border-indigo-900/40 shadow-xs'
                      : 'bg-neutral-50/40 dark:bg-neutral-900/40 border-neutral-200 dark:border-neutral-800 opacity-60'
                  }`}
                >
                  <div className={`p-3 rounded-xl shrink-0 ${
                    isUnlocked
                      ? 'bg-indigo-500 text-white shadow-xs animate-bounce'
                      : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-600'
                  }`}>
                    {/* Render badge icon conditionally based on its title */}
                    <Award className="w-5 h-5" />
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-neutral-950 dark:text-white flex items-center gap-1.5 leading-snug">
                      {localBadge.title}
                      {isUnlocked && <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                    </h4>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-relaxed mt-1">
                      {localBadge.description}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between border-t border-neutral-100 dark:border-neutral-800 pt-2 text-[10px]">
                      <span className="font-bold text-neutral-400">{language === 'en' ? 'REQ' : '解锁条件'}: {localBadge.condition}</span>
                      {isUnlocked && (
                        <span className="font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/35 px-1.5 py-0.5 rounded">
                          {language === 'en' ? `Unlocked ${badge.unlockedAt?.split('-')[2]} May` : `于 5月${badge.unlockedAt?.split('-')[2]}日 解锁`}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeSubTab === 'reviews' && (
        <div id="goal-reviews-screen" className="space-y-6">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-3xl p-6 shadow-xs">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h3 className="text-base font-bold text-neutral-800 dark:text-white">
                  {language === 'en' ? 'Periodic Goal Review & Reflections' : '周期自省与目标校准日志'}
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {language === 'en' 
                    ? 'Submit weekly and monthly self-evaluation reports to track growth score trajectories.' 
                    : '在这里撰写您的本期总结、高光事件并赋分，以便动态调优下阶段的学习与习惯进度。'}
                </p>
              </div>

              <button
                id="btn-trigger-review-form"
                onClick={() => setShowAddReview(!showAddReview)}
                className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl cursor-pointer"
              >
                {showAddReview ? (language === 'en' ? 'Cancel Review' : '取消汇报') : (language === 'en' ? 'New Periodic Evaluation' : '撰写新成长日志')}
              </button>
            </div>

            {showAddReview && (
              <form
                id="evaluation-creation-form"
                onSubmit={handleSubmitReview}
                className="p-5 border border-indigo-100 dark:border-indigo-900 bg-indigo-50/15 dark:bg-indigo-950/5 rounded-2xl mb-6 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Review Type */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] uppercase font-bold text-neutral-400">{language === 'en' ? 'Review Interval' : '评估汇报周期'}</label>
                    <select
                      id="rev-type-select"
                      value={reviewType}
                      onChange={e => setReviewType(e.target.value as 'Weekly' | 'Monthly')}
                      className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs font-semibold focus:outline-none"
                    >
                      <option value="Weekly">{language === 'en' ? 'Weekly Cycle' : '周报周期'}</option>
                      <option value="Monthly">{language === 'en' ? 'Monthly Cycle' : '月报周期'}</option>
                    </select>
                  </div>

                  {/* Period label */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] uppercase font-bold text-neutral-400">{language === 'en' ? 'Timeframe Label' : '所属周期名称'}</label>
                    <input
                      id="rev-period-input"
                      type="text"
                      placeholder={language === 'en' ? 'e.g. Week 22, 2026 or May 2026' : '例如：2026年第22周，或者5月份'}
                      value={reviewPeriod}
                      onChange={e => setReviewPeriod(e.target.value)}
                      required
                      className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs font-semibold focus:outline-none"
                    />
                  </div>

                  {/* Growth score scaling */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] uppercase font-bold text-neutral-400">{language === 'en' ? 'Estimated Growth Score (1-100)' : '综合效能打分阶梯 (10-100)'}</label>
                    <input
                      id="rev-score-input"
                      type="number"
                      min="10"
                      max="100"
                      value={reviewGrowthScore}
                      onChange={e => setReviewGrowthScore(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs font-bold focus:outline-none"
                    />
                  </div>
                </div>

                {/* Highlights list adding */}
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-neutral-400 block">{language === 'en' ? 'Performance Highlights' : '本阶段自律高光突破'}</label>
                  <div className="flex gap-2">
                    <input
                      id="rev-highlight-text-input"
                      type="text"
                      placeholder={language === 'en' ? 'Add specific achievement (e.g. Cleared 3 high priority tasks)' : '例如：连续四天背单词、全部日常规划均落实完成...'}
                      value={reviewHighlightInput}
                      onChange={e => setReviewHighlightInput(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs text-neutral-800 dark:text-white font-semibold focus:outline-none"
                    />
                    <button
                      id="btn-add-highlight-list"
                      type="button"
                      onClick={handleAddHighlight}
                      className="px-3 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      {language === 'en' ? 'Append' : '追加高光'}
                    </button>
                  </div>

                  {reviewHighlightsList.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {reviewHighlightsList.map((hl, idx) => (
                        <span key={idx} className="bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-400 text-[10px] font-bold py-1 px-2.5 rounded-full flex items-center gap-1">
                          {hl}
                          <button type="button" onClick={() => handleRemoveHighlight(idx)} className="text-red-500 font-bold ml-1">x</button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Reflection Notes */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] uppercase font-bold text-neutral-400">{language === 'en' ? 'Reflection & Future Settings' : '认知瓶颈反思 & 下期调优策略'}</label>
                  <textarea
                    id="rev-reflection-textarea"
                    placeholder={language === 'en' ? 'Reflect on obstacles this week or plan pivots going forward...' : '说一说阻拦完成任务的瓶颈，或者对未来动作的微调优化设计...'}
                    rows={3}
                    value={reviewReflection}
                    onChange={e => setReviewReflection(e.target.value)}
                    required
                    className="w-full p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs font-semibold focus:outline-none"
                  />
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    id="submit-evaluation-btn"
                    type="submit"
                    className="px-5 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl cursor-pointer"
                  >
                    {language === 'en' ? 'Commit Periodic Review' : '保存本期自省日志'}
                  </button>
                </div>
              </form>
            )}

            {/* Existing Evaluation Report History Cards */}
            <div className="space-y-6">
              {reviews.map(report => {
                return (
                  <div
                    id={`review-report-card-${report.id}`}
                    key={report.id}
                    className="p-5 border border-neutral-100 dark:border-neutral-800 rounded-2xl bg-neutral-50/20 dark:bg-neutral-950/20 shadow-xs"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                          report.type === 'Weekly' ? 'bg-indigo-500 text-white' : 'bg-amber-500 text-white'
                        }`}>
                          {report.type === 'Weekly' ? (language === 'en' ? 'Weekly' : '自律周报') : (language === 'en' ? 'Monthly' : '成长月报')}
                        </span>
                        <h4 className="text-xs font-bold text-neutral-950 dark:text-white">
                          {language === 'en' ? 'Evaluation cycle:' : '评估归属周期:'} {report.periodLabel}
                        </h4>
                      </div>

                      <div className="text-xs font-bold text-neutral-500 flex items-center gap-1.5">
                        {language === 'en' ? 'Focus Score Index:' : '效能成长打分:'} 
                        <span className="text-indigo-600 dark:text-indigo-400 font-extrabold bg-indigo-50 dark:bg-indigo-950/50 px-2 py-0.5 rounded text-[11px]">
                          {report.growthScore}/100
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3 pl-1">
                      <div>
                        <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase block tracking-wider mb-1">
                          {language === 'en' ? 'Highlights Captured' : '高光成绩事件'}
                        </span>
                        <ul className="list-disc list-inside text-xs text-neutral-800 dark:text-neutral-200 space-y-1">
                          {report.highlights.map((hl, i) => (
                            <li key={i}>{hl}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="border-t border-neutral-200 dark:border-neutral-800 pt-2 pb-1">
                        <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase block tracking-wider mb-1">
                          {language === 'en' ? 'Highlights Captured' : '高光成绩事件'}
                        </span>
                        <ul className="list-disc list-inside text-xs text-neutral-800 dark:text-neutral-200 space-y-1">
                          {report.highlights.map((hl, i) => (
                            <li key={i}>{hl}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="border-t border-neutral-200 dark:border-neutral-800 pt-2 pb-1">
                        <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase block tracking-wider mb-1">
                          {language === 'en' ? 'Personal Reflection Notes' : '成长认知与调校想法'}
                        </span>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed italic font-medium">
                          "{report.reflectionText}"
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
