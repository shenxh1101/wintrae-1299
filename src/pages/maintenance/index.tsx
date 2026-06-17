import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, Image, Button, ScrollView, Textarea } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { useAppStore } from '@/store';
import type { MaintenanceRecord } from '@/types';

const typeFilters = [
  { key: 'all', name: '全部', icon: '📋' },
  { key: 'watering', name: '浇水', icon: '💧' },
  { key: 'pruning', name: '修剪', icon: '✂️' },
  { key: 'repotting', name: '换盆', icon: '🪴' },
  { key: 'fertilizing', name: '施肥', icon: '🌿' }
];

const MaintenancePage: React.FC = () => {
  const { maintenanceRecords, plants, completeMaintenance } = useAppStore();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [activeType, setActiveType] = useState('all');
  const [showCheckinModal, setShowCheckinModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState<MaintenanceRecord | null>(null);
  const [checkinNote, setCheckinNote] = useState('');
  const [checkinPhotos, setCheckinPhotos] = useState<string[]>([]);

  const formatDate = useCallback((date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const weekDay = weekDays[date.getDay()];
    return { main: `${month}月${day}日`, sub: `${year}年 ${weekDay}` };
  }, []);

  const dateStr = useMemo(() => {
    const year = selectedDate.getFullYear();
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const day = String(selectedDate.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, [selectedDate]);

  const todayStr = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, []);

  const { overdueTasks, todayTasks, completedTasks } = useMemo(() => {
    const filtered = activeType === 'all'
      ? maintenanceRecords
      : maintenanceRecords.filter((r) => r.type === activeType);

    const overdue = filtered.filter((r) => {
      const taskDate = r.scheduledAt.slice(0, 10);
      return r.status === 'overdue' || (r.status === 'pending' && taskDate < todayStr);
    });

    const today = filtered.filter((r) => {
      const taskDate = r.scheduledAt.slice(0, 10);
      return taskDate === dateStr && r.status !== 'completed';
    });

    const completed = filtered.filter((r) => {
      const taskDate = r.scheduledAt.slice(0, 10);
      return taskDate === dateStr && r.status === 'completed';
    });

    return { overdueTasks: overdue, todayTasks: today, completedTasks: completed };
  }, [maintenanceRecords, activeType, dateStr, todayStr]);

  const stats = useMemo(() => {
    const todayRecords = maintenanceRecords.filter(
      (r) => r.scheduledAt.slice(0, 10) === todayStr
    );
    return {
      pending: todayRecords.filter((r) => r.status === 'pending').length,
      completed: todayRecords.filter((r) => r.status === 'completed').length,
      overdue: maintenanceRecords.filter((r) => r.status === 'overdue').length
    };
  }, [maintenanceRecords, todayStr]);

  const handlePrevDay = useCallback(() => {
    setSelectedDate((prev) => new Date(prev.getTime() - 86400000));
  }, []);

  const handleNextDay = useCallback(() => {
    setSelectedDate((prev) => new Date(prev.getTime() + 86400000));
  }, []);

  const handleTaskClick = useCallback((task: MaintenanceRecord) => {
    if (task.status === 'completed') return;
    console.log('[Maintenance] 选择任务:', task.plantName, task.typeName);
    setSelectedTask(task);
    setCheckinNote(task.note || '');
    setCheckinPhotos(task.photo ? [task.photo] : []);
    setShowCheckinModal(true);
  }, []);

  const handleQuickComplete = useCallback((task: MaintenanceRecord) => {
    if (task.status === 'completed') return;
    console.log('[Maintenance] 快速完成任务:', task.plantName);
    Taro.showModal({
      title: '确认完成',
      content: `确定完成「${task.plantName}」的${task.typeName}吗？`,
      success: (res) => {
        if (res.confirm) {
          completeMaintenance(task.id);
          Taro.showToast({ title: '完成打卡', icon: 'success' });
          console.log('[Maintenance] 任务完成:', task.id);
        }
      }
    });
  }, [completeMaintenance]);

  const handleCheckinSubmit = useCallback(() => {
    if (!selectedTask) return;
    console.log('[Maintenance] 提交打卡:', selectedTask.plantName, checkinNote, checkinPhotos);
    completeMaintenance(
      selectedTask.id,
      checkinNote,
      checkinPhotos[0]
    );
    setShowCheckinModal(false);
    Taro.showToast({ title: '打卡成功', icon: 'success' });
    console.log('[Maintenance] 打卡完成:', selectedTask.id);
  }, [selectedTask, checkinNote, checkinPhotos, completeMaintenance]);

  const handleAddPhoto = useCallback(() => {
    Taro.chooseImage({
      count: 3,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        console.log('[Maintenance] 选择图片:', res.tempFilePaths);
        setCheckinPhotos((prev) => [...prev, ...res.tempFilePaths].slice(0, 3));
      },
      fail: (err) => {
        console.error('[Maintenance] 选择图片失败:', err);
      }
    });
  }, []);

  const handleRemovePhoto = useCallback((index: number) => {
    setCheckinPhotos((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const getPlantLocation = useCallback((plantId: string) => {
    const plant = plants.find((p) => p.id === plantId);
    return plant?.location || '';
  }, [plants]);

  const renderTaskCard = useCallback((task: MaintenanceRecord) => {
    const isCompleted = task.status === 'completed';
    const isOverdue = task.status === 'overdue' ||
      (task.status === 'pending' && task.scheduledAt.slice(0, 10) < todayStr);

    return (
      <View
        key={task.id}
        className={styles.taskCard}
        onClick={() => !isCompleted && handleTaskClick(task)}
      >
        <View
          className={classnames(
            styles.statusBar,
            isCompleted ? styles.completed : isOverdue ? styles.overdue : styles.pending
          )}
        />
        <View className={styles.taskContent}>
          <View className={styles.taskInfo}>
            <View className={styles.taskHeader}>
              <Text className={styles.plantName}>{task.plantName}</Text>
              <Text className={styles.typeTag}>{task.typeName}</Text>
            </View>
            <View className={styles.taskMeta}>
              <View className={styles.metaItem}>
                <Text className={styles.metaIcon}>⏰</Text>
                <Text>{task.scheduledAt.slice(11, 16)}</Text>
              </View>
              <View className={styles.metaItem}>
                <Text className={styles.metaIcon}>📍</Text>
                <Text>{getPlantLocation(task.plantId)}</Text>
              </View>
            </View>
            {task.note && (
              <Text className={styles.taskNote}>📝 {task.note}</Text>
            )}
            {task.photo && (
              <Image
                className={styles.taskPhoto}
                src={task.photo}
                mode="aspectFill"
                onError={(e) => console.error('[Maintenance] 图片加载失败:', e)}
              />
            )}
          </View>
          <Button
            className={classnames(
              styles.checkBtn,
              isCompleted && styles.checked,
              isCompleted && styles.disabled
            )}
            onClick={(e) => {
              e.stopPropagation();
              !isCompleted && handleQuickComplete(task);
            }}
          >
            ✓
          </Button>
        </View>
      </View>
    );
  }, [todayStr, getPlantLocation, handleTaskClick, handleQuickComplete]);

  useDidShow(() => {
    console.log('[Maintenance] 页面显示');
  });

  const dateDisplay = formatDate(selectedDate);

  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <View className={styles.dateSelector}>
          <Button className={styles.navBtn} onClick={handlePrevDay}>‹</Button>
          <View className={styles.dateInfo}>
            <Text className={styles.dateMain}>{dateDisplay.main}</Text>
            <Text className={styles.dateSub}>{dateDisplay.sub}</Text>
          </View>
          <Button className={styles.navBtn} onClick={handleNextDay}>›</Button>
        </View>

        <View className={styles.statsRow}>
          <View className={classnames(styles.statCard, styles.warning)}>
            <Text className={styles.statIcon}>📋</Text>
            <Text className={styles.statValue}>{stats.pending}</Text>
            <Text className={styles.statLabel}>待办</Text>
          </View>
          <View className={classnames(styles.statCard, styles.success)}>
            <Text className={styles.statIcon}>✅</Text>
            <Text className={styles.statValue}>{stats.completed}</Text>
            <Text className={styles.statLabel}>已完成</Text>
          </View>
          <View className={classnames(styles.statCard, styles.danger)}>
            <Text className={styles.statIcon}>⚠️</Text>
            <Text className={styles.statValue}>{stats.overdue}</Text>
            <Text className={styles.statLabel}>逾期</Text>
          </View>
        </View>
      </View>

      <ScrollView className={styles.typeFilters} scrollX>
        {typeFilters.map((filter) => (
          <Button
            key={filter.key}
            className={classnames(styles.filterItem, activeType === filter.key && styles.active)}
            onClick={() => setActiveType(filter.key)}
          >
            <Text className={styles.filterIcon}>{filter.icon}</Text>
            {filter.name}
          </Button>
        ))}
      </ScrollView>

      <ScrollView scrollY>
        {overdueTasks.length > 0 && (
          <View className={styles.taskSection}>
            <View className={styles.sectionTitle}>
              <Text className={styles.titleText}>⚠️ 逾期任务</Text>
              <Text className={styles.titleCount}>{overdueTasks.length}</Text>
            </View>
            <View className={styles.taskList}>
              {overdueTasks.map(renderTaskCard)}
            </View>
          </View>
        )}

        <View className={styles.taskSection}>
          <View className={styles.sectionTitle}>
            <Text className={styles.titleText}>今日待办</Text>
            <Text className={styles.titleCount}>{todayTasks.length}</Text>
          </View>
          {todayTasks.length === 0 ? (
            <View className={styles.emptyState}>
              <Text className={styles.emptyIcon}>🌱</Text>
              <Text className={styles.emptyText}>今日暂无待办任务</Text>
            </View>
          ) : (
            <View className={styles.taskList}>
              {todayTasks.map(renderTaskCard)}
            </View>
          )}
        </View>

        {completedTasks.length > 0 && (
          <View className={styles.taskSection}>
            <View className={styles.sectionTitle}>
              <Text className={styles.titleText}>✅ 已完成</Text>
              <Text className={styles.titleCount}>{completedTasks.length}</Text>
            </View>
            <View className={styles.taskList}>
              {completedTasks.map(renderTaskCard)}
            </View>
          </View>
        )}
      </ScrollView>

      {showCheckinModal && selectedTask && (
        <View className={styles.modalOverlay} onClick={() => setShowCheckinModal(false)}>
          <View
            className={classnames(styles.modalContent, styles.checkinModal)}
            onClick={(e) => e.stopPropagation()}
          >
            <Text className={styles.modalTitle}>养护打卡</Text>

            <View className={styles.taskSummary}>
              <Text className={styles.summaryPlant}>{selectedTask.plantName}</Text>
              <Text className={styles.summaryType}>
                {selectedTask.typeName} · {selectedTask.scheduledAt.slice(11, 16)}
              </Text>
            </View>

            <View className={styles.formItem}>
              <Text className={styles.label}>养护备注</Text>
              <Textarea
                className={styles.textarea}
                placeholder="请输入养护情况备注..."
                value={checkinNote}
                onInput={(e) => setCheckinNote(e.detail.value)}
              />
            </View>

            <View className={styles.photoSection}>
              <Text className={styles.photoLabel}>上传照片（最多3张）</Text>
              <View className={styles.photoGrid}>
                {checkinPhotos.map((photo, index) => (
                  <View key={index} className={styles.photoItem}>
                    <Image
                      className={styles.photoImg}
                      src={photo}
                      mode="aspectFill"
                      onError={(e) => console.error('[Maintenance] 图片加载失败:', e)}
                    />
                    <Button
                      className={styles.removeBtn}
                      onClick={() => handleRemovePhoto(index)}
                    >
                      ×
                    </Button>
                  </View>
                ))}
                {checkinPhotos.length < 3 && (
                  <Button className={styles.addPhotoBtn} onClick={handleAddPhoto}>
                    +
                  </Button>
                )}
              </View>
            </View>

            <View className={styles.modalActions}>
              <Button
                className={classnames(styles.btn, styles.cancel)}
                onClick={() => setShowCheckinModal(false)}
              >
                取消
              </Button>
              <Button
                className={classnames(styles.btn, styles.confirm)}
                onClick={handleCheckinSubmit}
              >
                完成打卡
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default MaintenancePage;
