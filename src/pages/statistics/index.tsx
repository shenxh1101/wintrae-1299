import React, { useMemo, useCallback } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { useAppStore } from '@/store';

const StatisticsPage: React.FC = () => {
  const { statistics, plants, maintenanceRecords, customers, calendarTasks } = useAppStore();

  const summaryStats = useMemo(() => {
    const totalPlants = plants.reduce((sum, p) => sum + p.quantity, 0);
    const lowStock = plants.filter((p) => p.quantity > 0 && p.quantity <= p.minQuantity).length;
    const outOfStock = plants.filter((p) => p.quantity === 0).length;
    const pendingTasks = calendarTasks.filter((t) => t.status !== 'completed').length;

    const totalSales = statistics.hotSales.reduce((sum, s) => sum + s.amount, 0);
    const totalLoss = statistics.loss.reduce((sum, l) => sum + l.count, 0);

    return {
      totalPlants,
      lowStock,
      outOfStock,
      pendingTasks,
      totalSales,
      totalLoss
    };
  }, [plants, calendarTasks, statistics]);

  const maxHotSalesCount = useMemo(() => {
    return Math.max(...statistics.hotSales.map((s) => s.count), 1);
  }, [statistics.hotSales]);

  const maxAfterSalesCount = useMemo(() => {
    return Math.max(...statistics.afterSales.map((s) => s.count), 1);
  }, [statistics.afterSales]);

  const maxWorkload = useMemo(() => {
    return Math.max(...statistics.workload.map((w) => w.count), 1);
  }, [statistics.workload]);

  const getRankClass = useCallback((index: number) => {
    if (index === 0) return styles.top1;
    if (index === 1) return styles.top2;
    if (index === 2) return styles.top3;
    return '';
  }, []);

  const handleItemClick = useCallback((title: string) => {
    console.log('[Statistics] 点击:', title);
    Taro.showToast({ title: title, icon: 'none' });
  }, []);

  useDidShow(() => {
    console.log('[Statistics] 页面显示');
  });

  return (
    <View className={styles.container}>
      <View className={styles.summaryCards}>
        <View className={styles.summaryCard}>
          <Text className={styles.summaryIcon}>🌿</Text>
          <Text className={styles.summaryValue}>{summaryStats.totalPlants}</Text>
          <Text className={styles.summaryLabel}>总库存（盆）</Text>
        </View>
        <View className={classnames(styles.summaryCard, styles.warning)}>
          <Text className={styles.summaryIcon}>⚠️</Text>
          <Text className={styles.summaryValue}>{summaryStats.lowStock}</Text>
          <Text className={styles.summaryLabel}>库存不足（种）</Text>
        </View>
        <View className={classnames(styles.summaryCard, styles.danger)}>
          <Text className={styles.summaryIcon}>❌</Text>
          <Text className={styles.summaryValue}>{summaryStats.outOfStock}</Text>
          <Text className={styles.summaryLabel}>已缺货（种）</Text>
        </View>
        <View className={styles.summaryCard}>
          <Text className={styles.summaryIcon}>📋</Text>
          <Text className={styles.summaryValue}>{summaryStats.pendingTasks}</Text>
          <Text className={styles.summaryLabel}>待办任务</Text>
        </View>
      </View>

      <ScrollView scrollY>
        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>
              <Text className={styles.sectionIcon}>🏆</Text>
              热销品种排行
            </Text>
          </View>
          <View className={styles.rankingList}>
            {statistics.hotSales.map((item, index) => (
              <View
                key={item.name}
                className={styles.rankingItem}
                onClick={() => handleItemClick(item.name)}
              >
                <Text className={classnames(styles.rank, getRankClass(index))}>
                  {index + 1}
                </Text>
                <View className={styles.itemContent}>
                  <Text className={styles.itemName}>{item.name}</Text>
                  <View className={styles.progressBar}>
                    <View
                      className={styles.progressFill}
                      style={{ width: `${(item.count / maxHotSalesCount) * 100}%` }}
                    />
                  </View>
                </View>
                <View className={styles.itemValue}>
                  <Text className={styles.mainValue}>{item.count} 盆</Text>
                  <Text className={styles.subValue}>¥{item.amount}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>
              <Text className={styles.sectionIcon}>📅</Text>
              本周工作量
            </Text>
          </View>
          <View className={styles.workloadChart}>
            {statistics.workload.map((item) => (
              <View key={item.day} className={styles.chartBar}>
                <View
                  className={styles.barFill}
                  style={{ height: `${(item.count / maxWorkload) * 180 + 20}rpx` }}
                >
                  <Text className={styles.barValue}>{item.count}</Text>
                </View>
                <Text className={styles.barLabel}>{item.day}</Text>
              </View>
            ))}
          </View>
        </View>

        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>
              <Text className={styles.sectionIcon}>📉</Text>
              损耗统计
            </Text>
          </View>
          <View className={styles.lossList}>
            {statistics.loss.map((item) => (
              <View
                key={item.name}
                className={styles.lossItem}
                onClick={() => handleItemClick(item.name)}
              >
                <View className={styles.lossInfo}>
                  <Text className={styles.lossName}>{item.name}</Text>
                  <Text className={styles.lossReason}>原因：{item.reason}</Text>
                </View>
                <Text className={styles.lossCount}>
                  {item.count}<Text className={styles.unit}>盆</Text>
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>
              <Text className={styles.sectionIcon}>❓</Text>
              售后问题排行
            </Text>
          </View>
          <View className={styles.afterSalesList}>
            {statistics.afterSales.map((item) => (
              <View
                key={item.problem}
                className={styles.afterSalesItem}
                onClick={() => handleItemClick(item.problem)}
              >
                <Text className={styles.problemName}>{item.problem}</Text>
                <View className={styles.problemCount}>
                  <Text className={styles.countValue}>{item.count}</Text>
                  <Text className={styles.countUnit}>次</Text>
                  <View className={styles.countBar}>
                    <View
                      className={styles.barFill}
                      style={{ width: `${(item.count / maxAfterSalesCount) * 100}%` }}
                    />
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>
              <Text className={styles.sectionIcon}>📊</Text>
              业务概览
            </Text>
          </View>
          <View className={styles.rankingList}>
            <View className={styles.rankingItem}>
              <Text className={classnames(styles.rank, styles.top1)}>¥</Text>
              <View className={styles.itemContent}>
                <Text className={styles.itemName}>总销售额</Text>
              </View>
              <View className={styles.itemValue}>
                <Text className={styles.mainValue}>¥{summaryStats.totalSales}</Text>
              </View>
            </View>
            <View className={styles.rankingItem}>
              <Text className={classnames(styles.rank, styles.top2)}>🌱</Text>
              <View className={styles.itemContent}>
                <Text className={styles.itemName}>养护任务完成</Text>
              </View>
              <View className={styles.itemValue}>
                <Text className={styles.mainValue}>
                  {maintenanceRecords.filter((r) => r.status === 'completed').length} 次
                </Text>
              </View>
            </View>
            <View className={styles.rankingItem}>
              <Text className={classnames(styles.rank, styles.top3)}>👥</Text>
              <View className={styles.itemContent}>
                <Text className={styles.itemName}>客户总数</Text>
              </View>
              <View className={styles.itemValue}>
                <Text className={styles.mainValue}>{customers.length} 人</Text>
              </View>
            </View>
            <View className={styles.rankingItem}>
              <Text className={styles.rank}>💔</Text>
              <View className={styles.itemContent}>
                <Text className={styles.itemName}>总损耗</Text>
              </View>
              <View className={styles.itemValue}>
                <Text className={styles.mainValue} style={{ color: '#F53F3F' }}>
                  {summaryStats.totalLoss} 盆
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default StatisticsPage;
