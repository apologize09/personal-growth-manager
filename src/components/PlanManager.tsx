import React, { useState } from 'react';
import { PlanItem, PlanTimeframe, HobbyCategory } from '../types';
import { Target, Flag, Clock, Plus, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import { translations, Language } from '../utils/translations';

interface PlanManagerProps {
  plans: PlanItem[];
  onAddPlan: (title: string, details: string, timeframe: PlanTimeframe, priority: 'High' | 'Medium' | 'Low', estimatedMinutes: number, category?: HobbyCategory) => void;
  onTogglePlanCompleted: (id: string) => void;
  onDeletePlan: (id: string) => void;
  isDarkMode: boolean;
  onShowCelebration: (message: string) => void;
  language?: Language;
}

export default function PlanManager({
  plans,
  onAddPlan,
  onTogglePlanCompleted,
  onDeletePlan,
  isDarkMode,
  onShowCelebration,
  language = 'en'
}: PlanManagerProps) {
  const [activeTimeframe, setActiveTimeframe] = useState<PlanTimeframe>('Today');

  // New plan state
  const [showAddPlan, setShowAddPlan] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDetails, setNewDetails] = useState('');
  const [newPriority, setNewPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [newEstMinutes, setNewEstMinutes] = useState(30);
  const [newCategory, setNewCategory] = useState<HobbyCategory | 'None'>('None');

  const t = translations[language];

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

  const timeframes: { label: string; value: PlanTimeframe; desc: string }[] = language === 'en' ? [
    { label: "Today's Focus", value: 'Today', desc: 'Action points for May 27, 2026' },
    { label: "Tomorrow", value: 'Tomorrow', desc: 'Schedule for May 28, 2026' },
    { label: "This Week", value: 'Week', desc: 'Weekly habit integration targets' },
    { label: "This Month", value: 'Month', desc: 'Sizable project milestones' },
    { label: "6 Months", value: 'Semi-Annual', desc: 'Macro objectives and habits checking' },
    { label: "Annual", value: 'Annual', desc: 'Year-end lifestyle checkpoints' },
    { label: "5-Year Plan", value: 'Five-Year', desc: 'Long-term career & self dreams' },
  ] : [
    { label: "今日自律焦点", value: 'Today', desc: '2026年5月27日 核心行动清单' },
    { label: "明日行动部署", value: 'Tomorrow', desc: '2026年5月28日 行动节点预备' },
    { label: "本周习惯融合", value: 'Week', desc: '周度自律核心任务安排' },
    { label: "本月大中型里程碑", value: 'Month', desc: '月度具有标志性的战略突破' },
    { label: "半年度宏观目标", value: 'Semi-Annual', desc: '中长期里程碑与能力打底自省' },
    { label: "年度核心大满贯", value: 'Annual', desc: '年底能力与心态飞跃节点' },
    { label: "五年宏伟蓝图", value: 'Five-Year', desc: '远期职业、资产和自我实现梦想' },
  ];

  const handleAddPlanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const cat = newCategory === 'None' ? undefined : newCategory;
    onAddPlan(newTitle, newDetails, activeTimeframe, newPriority, newEstMinutes, cat);
    
    // reset form
    setNewTitle('');
    setNewDetails('');
    setNewPriority('Medium');
    setNewEstMinutes(30);
    setNewCategory('None');
    setShowAddPlan(false);

    onShowCelebration(language === 'en' ? `Added targeted item to your ${activeTimeframe} layout!` : `已成功为 ${activeTimeframe} 成长板块新增一条专属目标！`);
  };

  const filteredPlans = plans.filter(p => p.timeframe === activeTimeframe);

  const getPriorityBadgeClasses = (priority: 'High' | 'Medium' | 'Low') => {
    switch (priority) {
      case 'High':
        return 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/40';
      case 'Medium':
        return 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/40';
      case 'Low':
        return 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400';
    }
  };

  const getCategoryThemeColor = (cat?: HobbyCategory) => {
    switch (cat) {
      case 'English': return 'border-l-4 border-indigo-500';
      case 'Fitness': return 'border-l-4 border-emerald-500';
      case 'Reading': return 'border-l-4 border-amber-500';
      case 'Art': return 'border-l-4 border-rose-500';
      case 'Music': return 'border-l-4 border-violet-500';
      default: return 'border-l-4 border-neutral-300 dark:border-neutral-700';
    }
  };

  return (
    <div id="plans-module" className="space-y-6">

      {/* Module Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white flex items-center gap-2">
            <Target className="w-6 h-6 text-indigo-500" />
            {t.planTitle}
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            {t.planDesc}
          </p>
        </div>

        <button
          id="add-plan-action"
          onClick={() => setShowAddPlan(!showAddPlan)}
          className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all self-start cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          {showAddPlan 
            ? (language === 'en' ? 'Collapse Setup' : '关闭目标部署') 
            : (language === 'en' ? `Add ${activeTimeframe} Task` : `制定 [${timeframes.find(tf => tf.value === activeTimeframe)?.label || activeTimeframe}] 行动计划`)}
        </button>
      </div>

      {/* Horizonal Tab Scroll for Timelines */}
      <div className="flex overflow-x-auto pb-2 gap-1.5 scrollbar-thin scrollbar-thumb-neutral-200 dark:scrollbar-thumb-neutral-800">
        {timeframes.map(tf => {
          const isSelected = activeTimeframe === tf.value;
          const count = plans.filter(p => p.timeframe === tf.value).length;
          const pending = plans.filter(p => p.timeframe === tf.value && !p.isCompleted).length;

          return (
            <button
              id={`timeline-tab-${tf.value}`}
              key={tf.value}
              onClick={() => {
                setActiveTimeframe(tf.value);
                setShowAddPlan(false);
              }}
              className={`px-4 py-3 rounded-2xl text-xs font-bold transition-all shrink-0 border cursor-pointer flex flex-col items-start gap-1 ${
                isSelected
                  ? 'bg-neutral-900 dark:bg-white border-neutral-900 dark:border-white text-white dark:text-neutral-900'
                  : 'bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800'
              }`}
            >
              <span>{tf.label}</span>
              <span className={`text-[10px] uppercase font-bold ${isSelected ? 'text-indigo-400 dark:text-indigo-600' : 'text-neutral-400'}`}>
                {pending > 0 
                  ? (language === 'en' ? `${pending} pending` : `${pending} 条努力项`) 
                  : count > 0 
                    ? t.fullyCompleted 
                    : t.empty}
              </span>
            </button>
          );
        })}
      </div>

      {/* Add Plan item form */}
      {showAddPlan && (
        <form
          id="plan-creation-form"
          onSubmit={handleAddPlanSubmit}
          className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 shadow-sm transition-all"
        >
          <h3 className="text-sm font-bold text-neutral-800 dark:text-white mb-4 flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-indigo-500" /> 
            {language === 'en' ? `Setup New ${activeTimeframe} Objective` : `在 [${timeframes.find(tf => tf.value === activeTimeframe)?.label || activeTimeframe}] 新增努力目标`}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            {/* Title */}
            <div className="flex flex-col gap-1 col-span-1 md:col-span-2">
              <label className="text-[10px] uppercase font-extrabold text-neutral-400 dark:text-neutral-500">
                {language === 'en' ? 'Action Objective' : '计划目标项目'}
              </label>
              <input
                id="new-plan-title-input"
                type="text"
                placeholder={language === 'en' ? "e.g. Practise IELTS speaking mock section 1..." : "例如：进行雅思口语实战演练模考 Part 1..."}
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-800 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Estimate Minutes */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase font-extrabold text-neutral-400 dark:text-neutral-500">
                {language === 'en' ? 'Est. Completion (Minutes)' : '预估专注投入（分钟）'}
              </label>
              <input
                id="new-plan-est-input"
                type="number"
                min="1"
                max="2000"
                value={newEstMinutes}
                onChange={e => setNewEstMinutes(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-800 dark:text-white text-xs font-semibold focus:outline-none"
              />
            </div>

            {/* Details */}
            <div className="flex flex-col gap-1 col-span-1 md:col-span-2">
              <label className="text-[10px] uppercase font-extrabold text-neutral-400 dark:text-neutral-500">
                {language === 'en' ? 'Goal Details / Notes' : '备注信息 / 行动方法和预备资源'}
              </label>
              <input
                id="new-plan-details-input"
                type="text"
                placeholder={language === 'en' ? "e.g. Focus on vocabulary chunks..." : "例如：重点记忆本单元的学术关联搭配..."}
                value={newDetails}
                onChange={e => setNewDetails(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-800 dark:text-white text-xs font-semibold focus:outline-none"
              />
            </div>

            {/* Priority */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase font-extrabold text-neutral-400 dark:text-neutral-500">
                Task Priority
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['Low', 'Medium', 'High'] as const).map(p => (
                  <button
                    id={`prio-btn-${p}`}
                    key={p}
                    type="button"
                    onClick={() => setNewPriority(p)}
                    className={`py-2 text-[11px] font-bold rounded-xl transition-all border cursor-pointer ${
                      newPriority === p
                        ? p === 'High' ? 'bg-rose-500 border-rose-600 text-white' :
                          p === 'Medium' ? 'bg-amber-500 border-amber-600 text-white' :
                          'bg-neutral-800 dark:bg-white text-white dark:text-neutral-900 border-transparent'
                        : 'bg-neutral-50 dark:bg-neutral-950 dark:hover:bg-neutral-800 border-neutral-200 dark:border-neutral-800 text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Associate Category */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase font-extrabold text-neutral-400 dark:text-neutral-500">
                {language === 'en' ? 'Associate Project Link' : '关联自律打卡分类'}
              </label>
              <select
                id="new-plan-category-select"
                value={newCategory}
                onChange={e => setNewCategory(e.target.value as HobbyCategory | 'None')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-800 dark:text-white text-xs font-semibold focus:outline-none"
              >
                <option value="None">{language === 'en' ? 'None (General Action)' : '独立规划 (不关联自律项)'}</option>
                <option value="English">{language === 'en' ? 'English Learning' : '英语听说学练'}</option>
                <option value="Fitness">{language === 'en' ? 'Fitness & Cardio' : '硬核打加锻炼'}</option>
                <option value="Reading">{language === 'en' ? 'Tech Reading' : '深度著作读书'}</option>
                <option value="Art">{language === 'en' ? 'Digital Art' : '创意数码手绘'}</option>
                <option value="Music">{language === 'en' ? 'Music Session' : '器乐日常排练'}</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2.5">
            <button
              id="cancel-add-plan"
              type="button"
              onClick={() => setShowAddPlan(false)}
              className="px-4 py-2 border border-neutral-200 dark:border-neutral-800 rounded-xl text-xs font-semibold hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-500 dark:text-neutral-400 cursor-pointer"
            >
              {language === 'en' ? 'Cancel' : '取消'}
            </button>
            <button
              id="confirm-add-plan-submit"
              type="submit"
              className="px-5 py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl cursor-pointer"
            >
              {language === 'en' ? 'Draft Objective' : '确认制定努力项'}
            </button>
          </div>
        </form>
      )}

      {/* Active Timeframe details and Empty state / Core display */}
      <div className="bg-neutral-50 dark:bg-neutral-950/40 p-4 rounded-3xl border border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center justify-between mb-4 px-2">
          <div>
            <h3 className="text-xs font-extrabold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
              {language === 'en' ? `${activeTimeframe} Layout Details` : `【${timeframes.find(t => t.value === activeTimeframe)?.label || activeTimeframe}】规划明细`}
            </h3>
            <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              {timeframes.find(t => t.value === activeTimeframe)?.desc}
            </span>
          </div>
          <span className="text-xs font-bold text-neutral-500 bg-neutral-200/50 dark:bg-neutral-800/80 px-2.5 py-1 rounded-full">
            {filteredPlans.length} {language === 'en' ? 'objectives set' : '项成长计划'}
          </span>
        </div>

        {filteredPlans.length === 0 ? (
          <div className="bg-white dark:bg-neutral-900 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-2xl p-8 text-center">
            <AlertCircle className="w-8 h-8 text-neutral-400 mx-auto mb-2" />
            <p className="text-sm font-bold text-neutral-800 dark:text-neutral-200">
              {language === 'en' ? 'No plan targets established on this timeline slice.' : '在此规划维度下，您尚未拟定制胜成长目标。'}
            </p>
            <p className="text-xs text-neutral-500 dark:text-neutral-450 mt-1 max-w-sm mx-auto">
              {language === 'en' 
                ? `Keeping empty slots can feel peaceful, or you can click "Add ${activeTimeframe} Task" above to map your destiny!`
                : `适当留白是一种轻松生活方式，或者点击上方的“制定目标规划”按钮来亲手雕琢前行之路！`}
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredPlans.map(plan => {
              return (
                <div
                  id={`plan-card-${plan.id}`}
                  key={plan.id}
                  className={`bg-white dark:bg-neutral-900 p-4 rounded-2xl border transition-all shadow-xs flex items-center justify-between gap-4 ${getCategoryThemeColor(plan.category)} ${
                    plan.isCompleted
                      ? 'border-neutral-200/50 dark:border-neutral-800 opacity-65'
                      : 'border-neutral-100 dark:border-neutral-800'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {/* Checkbox */}
                    <button
                      id={`plan-checkbox-${plan.id}`}
                      onClick={() => onTogglePlanCompleted(plan.id)}
                      className={`w-5 h-5 rounded-lg border-2 mt-0.5 transition-all flex items-center justify-center cursor-pointer ${
                        plan.isCompleted
                          ? 'bg-indigo-500 border-indigo-500 text-white'
                          : 'border-neutral-300 dark:border-neutral-700 hover:border-indigo-500'
                      }`}
                    >
                      {plan.isCompleted && <span className="text-[10px] font-black">✓</span>}
                    </button>

                    <div>
                      <h4 className={`text-xs font-bold leading-tight ${
                        plan.isCompleted
                          ? 'line-through text-neutral-400 dark:text-neutral-500'
                          : 'text-neutral-800 dark:text-white'
                      }`}>
                        {plan.title}
                      </h4>
                      {plan.details && (
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 font-normal mt-1">
                          {plan.details}
                        </p>
                      )}

                      {/* Info Pills Row */}
                      <div className="flex flex-wrap gap-2 mt-2">
                        {plan.category && (
                          <span className="text-[9px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-1.5 py-0.5 rounded">
                            {language === 'en' ? `${getCategoryName(plan.category)} Link` : `关联自律：${getCategoryName(plan.category)}`}
                          </span>
                        )}
                        <span className="text-[9px] font-bold text-neutral-500 bg-neutral-100 dark:bg-neutral-800 px-1.5 py-0.5 rounded flex items-center gap-1">
                          <Clock className="w-2.5 h-2.5" />
                          {plan.estimatedMinutes}{language === 'en' ? 'm est.' : '分钟预估投入'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions right slot */}
                  <div className="flex items-center gap-2">
                    <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-sm ${getPriorityBadgeClasses(plan.priority)}`}>
                      {plan.priority === 'High' ? (language === 'en' ? 'High' : '高权重') : plan.priority === 'Medium' ? (language === 'en' ? 'Medium' : '中权重') : (language === 'en' ? 'Low' : '低排次')}
                    </span>

                    <button
                      id={`delete-plan-btn-${plan.id}`}
                      onClick={() => onDeletePlan(plan.id)}
                      className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 text-neutral-400 hover:text-rose-500 transition-all cursor-pointer"
                      title="Remove objective"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
