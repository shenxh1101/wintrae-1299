import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { useAppStore } from '@/store';
import type { CalendarTask } from '@/types';

const typeNames: Record<string, string> = {
  all: '全部',
  todo: '待办',
  delivery: '送货',
  maintenance: '养护',
  overdue: '逾期'
};

const typeIcons: Record<string, string> = {
  all: '📋',
  todo: '✓',
  delivery: '🚚',
  maintenance: '🌱',
  overdue: '⚠️'
};

const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

const CalendarPage: React.FC = () => {
  const { calendarTasks, completeTask } = useAppStore();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [activeType, setActiveType] = useState('all');

  const todayStr = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }, []);

  const selectedDateStr = useMemo(() => {
    return `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;
  }, [selectedDate]);

  const stats = useMemo(() => {
    const todayTasks = calendarTasks.filter((t) => t.date === todayStr && t.status !== 'completed');
    return {
      today: todayTasks.length,
      delivery: calendarTasks.filter((t) => t.date === todayStr && t.type === 'delivery' && t.status !== 'completed').length,
      overdue: calendarTasks.filter((t) => t.status === 'overdue').length
    };
  }, [calendarTasks, todayStr]);

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDay = firstDay.getDay();
    const totalDays = lastDay.getDate();

    const days: { date: Date; day: number; isOtherMonth: boolean }[] = [];

    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startDay - 1; i >= 0; i--) {
      days.push({
        date: new Date(year, month - 1, prevMonthLastDay - i),
        day: prevMonthLastDay - i,
        isOtherMonth: true
      });
    }

    for (let i = 1; i <= totalDays; i++) {
      days.push({
        date: new Date(year, month, i),
        day: i,
        isOtherMonth: false
      });
    }

    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      days.push({
        date: new Date(year, month + 1, i),
        day: i,
        isOtherMonth: true
      });
    }

    return days;
  }, [currentMonth]);

  const getDayTaskStatus = useCallback((date: Date) => {
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const dayTasks = calendarTasks.filter((t) => t.date === dateStr);
    const hasOverdue = dayTasks.some((t) => t.status === 'overdue');
    const hasDelivery = dayTasks.some((t) => t.type === 'delivery');
    const hasTask = dayTasks.length > 0;
    return { hasOverdue, hasDelivery, hasTask };
  }, [calendarTasks]);

  const filteredTasks = useMemo(() => {
    let tasks = calendarTasks.filter((t) => t.date === selectedDateStr);

    if (activeType === 'overdue') {
      tasks = calendarTasks.filter((t) => t.status === 'overdue');
    } else if (activeType !== 'all') {
      tasks = tasks.filter((t) => t.type === activeType && t.status !== 'completed');
    }

    return tasks.sort((a, b) => {
      if (a.status === 'overdue' && b.status !== 'overdue') return -1;
      if (a.status !== 'overdue' && b.status === 'overdue') return 1;
      return a.time.localeCompare(b.time);
    });
  }, [calendarTasks, selectedDateStr, activeType]);

  const handlePrevMonth = useCallback(() => {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  }, []);

  const handleNextMonth = useCallback(() => {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  }, []);

  const handleDayClick = useCallback((date: Date) => {
    console.log('[Calendar] 选择日期:', date.toDateString());
    setSelectedDate(date);
    setActiveType('all');
  }, []);

  const handleComplete = useCallback((task: CalendarTask) => {
    if (task.status === 'completed') return;
    console.log('[Calendar] 完成任务:', task.title);
    Taro.showModal({
      title: '确认完成',
      content: `确定完成「${task.title}」吗？`,
      success: (res) => {
        if (res.confirm) {
          completeTask(task.id);
          Taro.showToast({ title: '已完成', icon: 'success' });
          console.log('[Calendar] 任务完成:', task.id);
        }
      }
    });
  }, [completeTask]);

  const getTypeTagClass = useCallback((task: CalendarTask) => {
    if (task.status === 'overdue') return 'overdue';
    return task.type;
  }, []);

  const getTypeName = useCallback((task: CalendarTask) => {
    if (task.status === 'overdue') return '逾期';
    return typeNames[task.type];
  }, []);

  useDidShow(() => {
    console.log('[Calendar] 页面显示');
  });

  const monthTitle = `${currentMonth.getFullYear()}年${currentMonth.getMonth() + 1}月`;

  return (
    <View className={styles.container}>
      <View className={styles.statsRow}>
        <View className={styles.statCard}>
          <Text className={styles.statIcon}>📝</Text>
          <Text className={styles.statValue}>{stats.today}</Text>
          <Text className={styles.statLabel}>今日待办</Text>
        </View>
        <View className={classnames(styles.statCard, styles.warning)}>
          <Text className={styles.statIcon}>🚚</Text>
          <Text className={styles.statValue}>{stats.delivery}</Text>
          <Text className={styles.statLabel}>今日送货</Text>
        </View>
        <View className={classnames(styles.statCard, styles.danger)}>
          <Text className={styles.statIcon}>⚠️</Text>
          <Text className={styles.statValue}>{stats.overdue}</Text>
          <Text className={styles.statLabel}>逾期任务</Text>
        </View>
      </View>

      <View className={styles.calendarView}>
        <View className={styles.calendarHeader}>
          <Button className={styles.navBtn} onClick={handlePrevMonth}>‹</Button>
          <Text className={styles.monthTitle}>{monthTitle}</Text>
          <Button className={styles.navBtn} onClick={handleNextMonth}>›</Button>
        </View>

        <View className={styles.weekDays}>
          {weekDays.map((day) => (
            <Text key={day} className={styles.weekDay}>{day}</Text>
          ))}
        </View>

        <View className={styles.daysGrid}>
          {calendarDays.map(({ date, day, isOtherMonth }, index) => {
            const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
            const isToday = dateStr === todayStr;
            const isSelected = dateStr === selectedDateStr;
            const { hasOverdue, hasDelivery, hasTask } = getDayTaskStatus(date);

            return (
              <Button
                key={index}
                className={classnames(
                  styles.dayCell,
                  isOtherMonth && styles.otherMonth,
                  isToday && styles.today,
                  isSelected && !isToday && styles.selected,
                  hasDelivery && styles.hasDelivery,
                  hasOverdue && styles.hasOverdue
                )}
                onClick={() => handleDayClick(date)}
              >
                <Text className={styles.dayNumber}>{day}</Text>
                {hasTask && <View className={styles.taskDot} />}
              </Button>
            );
          })}
        </View>
      </View>

      <View className={styles.tabBar}>
        {Object.entries(typeNames).map(([key, name]) => (
          <Button
            key={key}
            className={classnames(styles.tabItem, activeType === key && styles.active)}
            onClick={() => setActiveType(key)}
          >
            <Text className={styles.tabIcon}>{typeIcons[key]}</Text>
            {name}
          </Button>
        ))}
      </View>

      <ScrollView scrollY className={styles.taskList}>
        {filteredTasks.length === 0 ? (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>📅</Text>
            <Text className={styles.emptyText}>
              {activeType === 'overdue' ? '暂无逾期任务' : `${selectedDateStr} 暂无任务`}
            </Text>
          </View>
        ) : (
          filteredTasks.map((task) => (
            <View key={task.id} className={styles.taskCard}>
              <View
                className={classnames(
                  styles.typeBar,
                  getTypeTagClass(task)
                )}
              />
              <View className={styles.taskContent}>
                <View className={styles.taskHeader}>
                  <Text className={styles.taskTitle}>{task.title}</Text>
                  <Text className={classnames(styles.typeTag, getTypeTagClass(task))}>
                    {getTypeName(task)}
                  </Text>
                </View>
                <View className={styles.taskTime}>
                  <View className={styles.timeItem}>
                    <Text className={styles.timeIcon}>⏰</Text>
                    <Text>{task.date} {task.time}</Text>
                  </View>
                </View>
                {task.description && (
                  <Text className={styles.taskDesc}>{task.description}</Text>
                )}
                {task.status !== 'completed' && (
                  <View className={styles.taskActions}>
                    <Button
                      className={classnames(styles.actionBtn, styles.complete)}
                      onClick={() => handleComplete(task)}
                    >
                      标记完成
                    </Button>
                  </View>
                )}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

export default CalendarPage;
