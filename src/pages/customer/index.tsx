import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, Image, Input, Button, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { useAppStore } from '@/store';
import type { Customer, ReturnRecord } from '@/types';

const tabs = [
  { key: 'all', name: '全部客户' },
  { key: 'pending', name: '待处理退换' }
];

const CustomerPage: React.FC = () => {
  const {
    customers,
    purchaseRecords,
    returnRecords,
    followUpNotes,
    processReturn,
    addFollowUpNote
  } = useAppStore();

  const [searchText, setSearchText] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [newFollowUp, setNewFollowUp] = useState('');

  const filteredCustomers = useMemo(() => {
    if (activeTab === 'pending') {
      const pendingCustomerIds = returnRecords
        .filter((r) => r.status === 'pending')
        .map((r) => r.customerId);
      return customers.filter((c) => pendingCustomerIds.includes(c.id));
    }

    return customers.filter((c) =>
      !searchText ||
      c.name.includes(searchText) ||
      c.phone.includes(searchText)
    );
  }, [customers, returnRecords, activeTab, searchText]);

  const stats = useMemo(() => {
    return {
      total: customers.length,
      pendingReturn: returnRecords.filter((r) => r.status === 'pending').length
    };
  }, [customers, returnRecords]);

  const getCustomerStats = useCallback((customerId: string) => {
    const purchases = purchaseRecords.filter((p) => p.customerId === customerId);
    const totalAmount = purchases.reduce((sum, p) => sum + p.totalAmount, 0);
    return {
      purchaseCount: purchases.length,
      totalAmount
    };
  }, [purchaseRecords]);

  const getCustomerPurchases = useCallback((customerId: string) => {
    return purchaseRecords.filter((p) => p.customerId === customerId);
  }, [purchaseRecords]);

  const getCustomerReturns = useCallback((customerId: string) => {
    return returnRecords.filter((r) => r.customerId === customerId);
  }, [returnRecords]);

  const getCustomerFollowUps = useCallback((customerId: string) => {
    return followUpNotes.filter((f) => f.customerId === customerId);
  }, [followUpNotes]);

  const handleCustomerClick = useCallback((customer: Customer) => {
    console.log('[Customer] 查看客户详情:', customer.name);
    setSelectedCustomer(customer);
    setShowDetailModal(true);
  }, []);

  const handleProcessReturn = useCallback((returnItem: ReturnRecord) => {
    console.log('[Customer] 处理退换:', returnItem.plantName);
    Taro.showModal({
      title: '确认处理',
      content: `确定完成「${returnItem.plantName}」的${returnItem.type === 'return' ? '退款' : '换货'}处理吗？`,
      success: (res) => {
        if (res.confirm) {
          processReturn(returnItem.id);
          Taro.showToast({ title: '处理完成', icon: 'success' });
          console.log('[Customer] 退换处理完成:', returnItem.id);
        }
      }
    });
  }, [processReturn]);

  const handleAddFollowUp = useCallback(() => {
    if (!selectedCustomer || !newFollowUp.trim()) {
      Taro.showToast({ title: '请输入备注内容', icon: 'none' });
      return;
    }
    console.log('[Customer] 添加回访备注:', selectedCustomer.name, newFollowUp);
    addFollowUpNote({
      id: Date.now().toString(),
      customerId: selectedCustomer.id,
      content: newFollowUp,
      createdAt: new Date().toISOString().slice(0, 10)
    });
    setNewFollowUp('');
    Taro.showToast({ title: '备注已添加', icon: 'success' });
  }, [selectedCustomer, newFollowUp, addFollowUpNote]);

  const getLatestPurchase = useCallback((customerId: string) => {
    const purchases = purchaseRecords.filter((p) => p.customerId === customerId);
    if (purchases.length === 0) return null;
    return purchases.sort((a, b) =>
      new Date(b.purchaseDate).getTime() - new Date(a.purchaseDate).getTime()
    )[0];
  }, [purchaseRecords]);

  useDidShow(() => {
    console.log('[Customer] 页面显示');
  });

  return (
    <View className={styles.container}>
      <View className={styles.searchBar}>
        <Text className={styles.searchIcon}>🔍</Text>
        <Input
          className={styles.searchInput}
          placeholder="搜索客户姓名或电话..."
          value={searchText}
          onInput={(e) => setSearchText(e.detail.value)}
        />
      </View>

      <View className={styles.statsBar}>
        <View className={styles.statItem}>
          <Text className={styles.statValue}>{stats.total}</Text>
          <Text className={styles.statLabel}>客户总数</Text>
        </View>
        <View className={styles.statItem}>
          <Text className={styles.statValue}>{stats.pendingReturn}</Text>
          <Text className={styles.statLabel}>待处理退换</Text>
        </View>
      </View>

      <View className={styles.tabBar}>
        {tabs.map((tab) => (
          <Button
            key={tab.key}
            className={classnames(styles.tabItem, activeTab === tab.key && styles.active)}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.name}
          </Button>
        ))}
      </View>

      <ScrollView scrollY className={styles.customerList}>
        {filteredCustomers.length === 0 ? (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>👥</Text>
            <Text className={styles.emptyText}>暂无客户数据</Text>
          </View>
        ) : (
          filteredCustomers.map((customer) => {
            const customerStats = getCustomerStats(customer.id);
            const latestPurchase = getLatestPurchase(customer.id);
            const pendingReturns = getCustomerReturns(customer.id).filter(
              (r) => r.status === 'pending'
            );

            return (
              <View
                key={customer.id}
                className={styles.customerCard}
                onClick={() => handleCustomerClick(customer)}
              >
                <Image
                  className={styles.avatar}
                  src={customer.avatar}
                  mode="aspectFill"
                  onError={(e) => console.error('[Customer] 头像加载失败:', e)}
                />
                <View className={styles.customerInfo}>
                  <View className={styles.customerHeader}>
                    <Text className={styles.customerName}>{customer.name}</Text>
                    <Text className={styles.customerPhone}>{customer.phone}</Text>
                  </View>
                  <View className={styles.customerMeta}>
                    <Text className={styles.metaItem}>
                      购买 {customerStats.purchaseCount} 次
                    </Text>
                    <Text className={styles.metaItem}>
                      消费 ¥{customerStats.totalAmount}
                    </Text>
                    {pendingReturns.length > 0 && (
                      <Text className={styles.metaItem} style={{ color: '#FF8F00' }}>
                        ⚠️ {pendingReturns.length} 笔待处理
                      </Text>
                    )}
                  </View>
                  {latestPurchase && (
                    <Text className={styles.latestPurchase}>
                      最近购买：{latestPurchase.plantName} · {latestPurchase.purchaseDate}
                    </Text>
                  )}
                </View>
                <Text className={styles.arrow}>›</Text>
              </View>
            );
          })
        )}
      </ScrollView>

      {showDetailModal && selectedCustomer && (
        <View className={styles.modalOverlay} onClick={() => setShowDetailModal(false)}>
          <View
            className={classnames(styles.modalContent, styles.detailModal)}
            onClick={(e) => e.stopPropagation()}
          >
            <View className={styles.modalHeader}>
              <Image
                className={styles.detailAvatar}
                src={selectedCustomer.avatar}
                mode="aspectFill"
              />
              <View className={styles.detailInfo}>
                <Text className={styles.detailName}>{selectedCustomer.name}</Text>
                <Text className={styles.detailPhone}>{selectedCustomer.phone}</Text>
                <Text className={styles.detailPhone}>
                  注册于 {selectedCustomer.createdAt}
                </Text>
              </View>
            </View>

            <View className={styles.section}>
              <Text className={styles.sectionTitle}>
                <Text className={styles.sectionIcon}>🛒</Text>
                购买记录
              </Text>
              {getCustomerPurchases(selectedCustomer.id).length === 0 ? (
                <Text className={styles.emptyText}>暂无购买记录</Text>
              ) : (
                getCustomerPurchases(selectedCustomer.id).map((purchase) => (
                  <View key={purchase.id} className={styles.purchaseItem}>
                    <View className={styles.purchaseHeader}>
                      <Text className={styles.plantName}>{purchase.plantName}</Text>
                      <Text className={styles.purchaseDate}>{purchase.purchaseDate}</Text>
                    </View>
                    <View className={styles.purchaseInfo}>
                      <Text>数量: {purchase.quantity} 盆</Text>
                      <Text className={styles.price}>¥{purchase.totalAmount}</Text>
                    </View>
                    <View className={styles.careAdvice}>
                      💡 养护建议：{purchase.careAdvice}
                    </View>
                  </View>
                ))
              )}
            </View>

            <View className={styles.section}>
              <Text className={styles.sectionTitle}>
                <Text className={styles.sectionIcon}>↩️</Text>
                退换处理
              </Text>
              {getCustomerReturns(selectedCustomer.id).length === 0 ? (
                <Text className={styles.emptyText}>暂无退换记录</Text>
              ) : (
                getCustomerReturns(selectedCustomer.id).map((returnItem) => (
                  <View key={returnItem.id} className={styles.returnItem}>
                    <View className={styles.returnHeader}>
                      <Text className={styles.plantName}>
                        {returnItem.type === 'return' ? '退款' : '换货'}：{returnItem.plantName}
                      </Text>
                      <Text
                        className={classnames(
                          styles.status,
                          returnItem.status === 'pending' ? styles.pending : styles.processed
                        )}
                      >
                        {returnItem.status === 'pending' ? '待处理' : '已处理'}
                      </Text>
                    </View>
                    <Text className={styles.returnReason}>原因：{returnItem.reason}</Text>
                    <Text className={styles.returnReason}>
                      申请时间：{returnItem.createdAt}
                    </Text>
                    {returnItem.status === 'pending' && (
                      <View className={styles.returnActions}>
                        <Button
                          className={styles.actionBtn}
                          onClick={() => handleProcessReturn(returnItem)}
                        >
                          标记已处理
                        </Button>
                      </View>
                    )}
                  </View>
                ))
              )}
            </View>

            <View className={styles.section}>
              <Text className={styles.sectionTitle}>
                <Text className={styles.sectionIcon}>📝</Text>
                回访备注
              </Text>
              {getCustomerFollowUps(selectedCustomer.id).map((note) => (
                <View key={note.id} className={styles.followUpItem}>
                  <Text className={styles.followUpContent}>{note.content}</Text>
                  <View className={styles.followUpMeta}>
                    <Text>{note.createdAt}</Text>
                    {note.nextFollowUp && (
                      <Text className={styles.nextFollowUp}>
                        下次回访：{note.nextFollowUp}
                      </Text>
                    )}
                  </View>
                </View>
              ))}
              <View className={styles.addSection}>
                <Input
                  className={styles.input}
                  placeholder="添加回访备注..."
                  value={newFollowUp}
                  onInput={(e) => setNewFollowUp(e.detail.value)}
                />
                <Button className={styles.addBtn} onClick={handleAddFollowUp}>
                  添加
                </Button>
              </View>
            </View>

            <Button
              className={styles.closeBtn}
              onClick={() => setShowDetailModal(false)}
            >
              关闭
            </Button>
          </View>
        </View>
      )}
    </View>
  );
};

export default CustomerPage;
