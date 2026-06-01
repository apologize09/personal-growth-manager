import React, { useState } from 'react';
import { SmartReminder, Hobby } from '../types';
import { Bell, BellOff, Sparkles, Clock, Calendar, CheckSquare, RefreshCcw, Smile, Languages } from 'lucide-react';
import { translations, Language } from '../utils/translations';

interface RemindersProps {
  reminders: SmartReminder[];
  hobbies: Hobby[];
  onToggleReminder: (id: string) => void;
  onAddReminder: (title: string, time: string, days: number[], hobbyId?: string) => void;
  onTriggerTestAlarm: (title: string) => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  onResetDatabase: () => void;
  onShowCelebration: (msg: string) => void;
  language?: Language;
  onChangeLanguage?: (lang: Language) => void;
}

export default function Reminders({
  reminders,
  hobbies,
  onToggleReminder,
  onAddReminder,
  onTriggerTestAlarm,
  isDarkMode,
  onToggleTheme,
  onResetDatabase,
  onShowCelebration,
  language = 'en',
  onChangeLanguage = () => {}
}: RemindersProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('08:00');
  const [newHobbyId, setNewHobbyId] = useState<string>('None');
  const [selectedDays, setSelectedDays] = useState<number[]>([]);

  const t = translations[language];

  const handleDaySelect = (dayIndex: number) => {
    if (selectedDays.includes(dayIndex)) {
      setSelectedDays(selectedDays.filter(d => d !== dayIndex));
    } else {
      setSelectedDays([...selectedDays, dayIndex]);
    }
  };

  const handleCreateReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newTime.trim() || selectedDays.length === 0) {
      alert(language === 'en' ? 'Please enter a title, set a time, and select at least 1 day.' : '请输入提醒名称，选择提醒时间，并勾选至少一个重复日期。');
      return;
    }

    const linkedId = newHobbyId === 'None' ? undefined : newHobbyId;
    onAddReminder(newTitle, newTime, selectedDays, linkedId);

    // reset Form
    setNewTitle('');
    setSelectedDays([]);
    setNewHobbyId('None');
    setShowAddForm(false);
    onShowCelebration(t.reminderCreatedAlert.replace('{title}', newTitle));
  };

  const daysLabelsEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const daysLabelsZh = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const daysLabels = language === 'en' ? daysLabelsEn : daysLabelsZh;

  return (
    <div id="reminders-settings-module" className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white flex items-center gap-2">
            <Bell className="w-6 h-6 text-indigo-500" />
            {t.settingsTitle}
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            {t.settingsDesc}
          </p>
        </div>

        <button
          id="btn-trigger-reminder-form"
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all self-start cursor-pointer shadow-xs"
        >
          <Clock className="w-4 h-4" />
          {showAddForm ? t.closeAddReminder : t.addReminder}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Reminders left side */}
        <div className="lg:col-span-2 space-y-4">
          {showAddForm && (
            <form
              id="reminder-creation-form"
              onSubmit={handleCreateReminder}
              className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 shadow-sm transition-all"
            >
              <h3 className="text-sm font-bold text-neutral-800 dark:text-white mb-4">
                {t.newReminderHeader}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                {/* Custom Title */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] uppercase font-bold text-neutral-400">{t.remainderPhrase}</label>
                  <input
                    id="new-rem-title-input"
                    type="text"
                    placeholder={t.placeholderReminder}
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-800 dark:text-white text-xs font-semibold focus:outline-none"
                  />
                </div>

                {/* HH:MM time picker */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] uppercase font-bold text-neutral-400">{t.hourLabel}</label>
                  <input
                    id="new-rem-time-input"
                    type="time"
                    value={newTime}
                    onChange={e => setNewTime(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-800 dark:text-white text-xs font-bold focus:outline-none"
                  />
                </div>

                {/* Associate Hobby category */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] uppercase font-bold text-neutral-400">{t.linkedTracker}</label>
                  <select
                    id="new-rem-hobby-select"
                    value={newHobbyId}
                    onChange={e => setNewHobbyId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-800 dark:text-white text-xs font-semibold focus:outline-none"
                  >
                    <option value="None">{t.generalReminder}</option>
                    {hobbies.map(hobby => (
                      <option key={hobby.id} value={hobby.id}>
                        {hobby.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Select Day array */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] uppercase font-bold text-neutral-400">{t.recurringDays}</label>
                  <div className="flex flex-wrap gap-1.5 py-2">
                    {daysLabels.map((dayLabel, index) => {
                      const isSelected = selectedDays.includes(index);
                      return (
                        <button
                          id={`rem-day-btn-${index}`}
                          key={index}
                          type="button"
                          onClick={() => handleDaySelect(index)}
                          className={`w-10 h-10 rounded-lg text-[10px] font-black transition-all border cursor-pointer ${
                            isSelected
                              ? 'bg-indigo-500 border-indigo-500 text-white shadow-xs'
                              : 'bg-neutral-50 dark:bg-neutral-950 hover:bg-neutral-100 border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400'
                          }`}
                        >
                          {dayLabel.slice(0, 2)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2.5">
                <button
                  id="cancel-add-reminder"
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 border border-neutral-200 dark:border-neutral-800 rounded-xl text-xs font-semibold hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-500 dark:text-neutral-400 cursor-pointer"
                >
                  {t.cancelAlert}
                </button>
                <button
                  id="confirm-add-reminder-submit"
                  type="submit"
                  className="px-5 py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl cursor-pointer"
                >
                  {t.draftAlert}
                </button>
              </div>
            </form>
          )}

          {/* List of current Reminders */}
          <div className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-neutral-800 dark:text-white">
              {t.activeSchedules}
            </h3>

            <div className="space-y-3">
              {reminders.map(reminder => {
                return (
                  <div
                    id={`reminder-card-${reminder.id}`}
                    key={reminder.id}
                    className="p-4 bg-neutral-50 dark:bg-neutral-950/20 border border-neutral-100 dark:border-neutral-800 rounded-2xl flex items-center justify-between gap-4 transition-all"
                  >
                    <div className="flex items-center gap-3.5">
                      <button
                        id={`btn-rem-toggle-${reminder.id}`}
                        onClick={() => onToggleReminder(reminder.id)}
                        className={`p-2.5 rounded-xl transition-all cursor-pointer ${
                          reminder.isActive
                            ? 'bg-indigo-500 text-white shadow-xs'
                            : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-500'
                        }`}
                        title={reminder.isActive ? 'Mute' : 'Activate'}
                      >
                        {reminder.isActive ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
                      </button>

                      <div>
                        <h4 className={`text-xs font-bold leading-tight ${
                          reminder.isActive ? 'text-neutral-800 dark:text-neutral-200' : 'text-neutral-400 dark:text-neutral-500 line-through'
                        }`}>
                          {reminder.title}
                        </h4>
                        
                        <div className="flex gap-2.5 items-center mt-1 text-[10px] font-bold text-neutral-500">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {reminder.time}
                          </span>
                          <span>•</span>
                          <span className="truncate max-w-xs">
                            {reminder.days.map(d => daysLabels[d].slice(0, 2)).join(', ')}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      id={`test-eval-alert-${reminder.id}`}
                      onClick={() => onTriggerTestAlarm(reminder.title)}
                      className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/35 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-400 text-[10px] font-black rounded-lg transition-all cursor-pointer"
                    >
                      {t.fireSimAlert}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Global Settings Side Panel (Theme selection, Database Wipe, Lang Toggle) */}
        <div className="space-y-6">
          {/* Language Preference Section */}
          <div className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-neutral-800 dark:text-white flex items-center gap-2">
              <Languages className="w-5 h-5 text-indigo-500" />
              {t.languageTitle}
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {t.languageDesc}
            </p>

            <div className="flex gap-2.5">
              <button
                id="language-selector-en"
                type="button"
                onClick={() => {
                  onChangeLanguage('en');
                  onShowCelebration("System language toggled to English!");
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                  language === 'en'
                    ? 'bg-indigo-500 border-indigo-500 text-white shadow-sm'
                    : 'bg-neutral-50 dark:bg-neutral-950 border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              >
                English
              </button>
              <button
                id="language-selector-zh"
                type="button"
                onClick={() => {
                  onChangeLanguage('zh');
                  onShowCelebration("系统语言成功切换为 简体中文！");
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                  language === 'zh'
                    ? 'bg-indigo-500 border-indigo-500 text-white shadow-sm'
                    : 'bg-neutral-50 dark:bg-neutral-950 border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              >
                简体中文
              </button>
            </div>
          </div>

          {/* Appearance Settings */}
          <div className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-neutral-800 dark:text-white">
              {t.appearanceTitle}
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {t.appearanceDesc}
            </p>

            <button
              id="appearance-preset-toggle"
              onClick={onToggleTheme}
              className="w-full py-2.5 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <Smile className="w-4 h-4 shrink-0" />
              {isDarkMode ? t.toggleThemeLight : t.toggleThemeDark}
            </button>
          </div>

          {/* Management settings and reset */}
          <div className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-rose-600 dark:text-rose-400">
              {t.maintenanceTitle}
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {t.maintenanceDesc}
            </p>

            <button
              id="database-reset-action"
              onClick={() => {
                if (confirm(t.resetWarning)) {
                  onResetDatabase();
                }
              }}
              className="w-full py-2.5 border border-rose-200 dark:border-rose-900 bg-rose-50/20 dark:bg-rose-950/25 hover:bg-rose-100/30 text-rose-600 dark:text-rose-400 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RefreshCcw className="w-4 h-4 animate-spin-reverse" />
              {t.resetAllData}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
