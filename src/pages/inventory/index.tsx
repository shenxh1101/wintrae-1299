import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, Image, Input, Button, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { useAppStore } from '@/store';
import type { Plant } from '@/types';

const InventoryPage: React.FC = () => {
  const { plants, addPlant, updatePlant, deletePlant, maintenanceCycles } = useAppStore();
  const [searchText, setSearchText] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'low' | 'out'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedPlant, setSelectedPlant] = useState<Plant | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState<Partial<Plant>>({
    name: '',
    species: '',
    spec: '',
    purchasePrice: 0,
    sellingPrice: 0,
    location: '',
    quantity: 0,
    minQuantity: 5,
    barcode: ''
  });

  const filteredPlants = useMemo(() => {
    return plants.filter((plant) => {
      const matchSearch = !searchText ||
        plant.name.includes(searchText) ||
        plant.barcode.includes(searchText) ||
        plant.species.toLowerCase().includes(searchText.toLowerCase());

      if (filterType === 'low') {
        return matchSearch && plant.quantity > 0 && plant.quantity <= plant.minQuantity;
      }
      if (filterType === 'out') {
        return matchSearch && plant.quantity === 0;
      }
      return matchSearch;
    });
  }, [plants, searchText, filterType]);

  const stats = useMemo(() => {
    const total = plants.length;
    const lowStock = plants.filter((p) => p.quantity > 0 && p.quantity <= p.minQuantity).length;
    const outOfStock = plants.filter((p) => p.quantity === 0).length;
    return { total, lowStock, outOfStock };
  }, [plants]);

  const handleScan = useCallback(() => {
    Taro.scanCode({
      success: (res) => {
        console.log('[Inventory] 扫码结果:', res.result);
        setSearchText(res.result);
      },
      fail: (err) => {
        console.error('[Inventory] 扫码失败:', err);
        Taro.showToast({ title: '扫码失败', icon: 'none' });
      }
    });
  }, []);

  const handleCardClick = useCallback((plant: Plant) => {
    console.log('[Inventory] 查看植物详情:', plant.name);
    setSelectedPlant(plant);
    setShowDetailModal(true);
  }, []);

  const handleAdd = useCallback(() => {
    console.log('[Inventory] 打开添加植物弹窗');
    setEditMode(false);
    setFormData({
      name: '',
      species: '',
      spec: '',
      purchasePrice: 0,
      sellingPrice: 0,
      location: '',
      quantity: 0,
      minQuantity: 5,
      barcode: ''
    });
    setShowAddModal(true);
  }, []);

  const handleEdit = useCallback(() => {
    if (!selectedPlant) return;
    console.log('[Inventory] 编辑植物:', selectedPlant.name);
    setEditMode(true);
    setFormData({ ...selectedPlant });
    setShowDetailModal(false);
    setShowAddModal(true);
  }, [selectedPlant]);

  const handleDelete = useCallback(() => {
    if (!selectedPlant) return;
    console.log('[Inventory] 删除植物:', selectedPlant.name);
    Taro.showModal({
      title: '确认删除',
      content: `确定要删除「${selectedPlant.name}」吗？`,
      success: (res) => {
        if (res.confirm) {
          deletePlant(selectedPlant.id);
          setShowDetailModal(false);
          Taro.showToast({ title: '删除成功', icon: 'success' });
          console.log('[Inventory] 植物删除成功:', selectedPlant.id);
        }
      }
    });
  }, [selectedPlant, deletePlant]);

  const handleFormSubmit = useCallback(() => {
    console.log('[Inventory] 提交表单数据:', formData);
    if (!formData.name || !formData.spec) {
      Taro.showToast({ title: '请填写名称和规格', icon: 'none' });
      return;
    }

    const now = new Date().toISOString().slice(0, 10);
    if (editMode && selectedPlant) {
      updatePlant({
        ...selectedPlant,
        ...formData,
        updatedAt: now,
        image: selectedPlant.image || `https://picsum.photos/id/${100 + Math.floor(Math.random() * 30)}/300/300`
      } as Plant);
      console.log('[Inventory] 植物更新成功:', formData.name);
    } else {
      const newPlant: Plant = {
        id: Date.now().toString(),
        name: formData.name || '',
        species: formData.species || '',
        spec: formData.spec || '',
        purchasePrice: formData.purchasePrice || 0,
        sellingPrice: formData.sellingPrice || 0,
        location: formData.location || '',
        quantity: formData.quantity || 0,
        minQuantity: formData.minQuantity || 5,
        barcode: formData.barcode || Date.now().toString(),
        image: `https://picsum.photos/id/${100 + Math.floor(Math.random() * 30)}/300/300`,
        createdAt: now,
        updatedAt: now
      };
      addPlant(newPlant);
      console.log('[Inventory] 植物添加成功:', newPlant.name);
    }

    setShowAddModal(false);
    Taro.showToast({ title: editMode ? '更新成功' : '添加成功', icon: 'success' });
  }, [formData, editMode, selectedPlant, updatePlant, addPlant]);

  const handleInputChange = useCallback((field: keyof Plant, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: ['purchasePrice', 'sellingPrice', 'quantity', 'minQuantity'].includes(field)
        ? Number(value) || 0
        : value
    }));
  }, []);

  const getQuantityClass = useCallback((plant: Plant) => {
    if (plant.quantity === 0) return styles.zero;
    if (plant.quantity <= plant.minQuantity) return styles.low;
    return '';
  }, []);

  const getCareCycle = useCallback((plantId: string) => {
    return maintenanceCycles[plantId] || { watering: 7, pruning: 30, repotting: 180, fertilizing: 60 };
  }, [maintenanceCycles]);

  useDidShow(() => {
    console.log('[Inventory] 页面显示');
  });

  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <View className={styles.searchBar}>
          <Text className={styles.searchIcon}>🔍</Text>
          <Input
            className={styles.searchInput}
            placeholder="搜索植物名称或条码..."
            value={searchText}
            onInput={(e) => setSearchText(e.detail.value)}
          />
          <Button className={styles.scanBtn} onClick={handleScan}>扫码</Button>
        </View>

        <ScrollView className={styles.filterTabs} scrollX>
          <Button
            className={classnames(styles.filterTab, filterType === 'all' && styles.active)}
            onClick={() => setFilterType('all')}
          >
            全部 ({stats.total})
          </Button>
          <Button
            className={classnames(styles.filterTab, filterType === 'low' && styles.active)}
            onClick={() => setFilterType('low')}
          >
            库存不足 ({stats.lowStock})
          </Button>
          <Button
            className={classnames(styles.filterTab, filterType === 'out' && styles.active)}
            onClick={() => setFilterType('out')}
          >
            已缺货 ({stats.outOfStock})
          </Button>
        </ScrollView>
      </View>

      <View className={styles.statsBar}>
        <View className={styles.statItem}>
          <Text className={styles.statValue}>{stats.total}</Text>
          <Text className={styles.statLabel}>总品种</Text>
        </View>
        <View className={classnames(styles.statItem, styles.warning)}>
          <Text className={styles.statValue}>{stats.lowStock}</Text>
          <Text className={styles.statLabel}>库存不足</Text>
        </View>
        <View className={classnames(styles.statItem, styles.warning)}>
          <Text className={styles.statValue}>{stats.outOfStock}</Text>
          <Text className={styles.statLabel}>已缺货</Text>
        </View>
      </View>

      <ScrollView className={styles.plantList} scrollY>
        {filteredPlants.length === 0 ? (
          <View className={styles.emptyState}>
            <Text className={styles.emptyText}>暂无植物数据</Text>
          </View>
        ) : (
          filteredPlants.map((plant) => (
            <View
              key={plant.id}
              className={styles.plantCard}
              onClick={() => handleCardClick(plant)}
            >
              <Image
                className={styles.plantImage}
                src={plant.image}
                mode="aspectFill"
                onError={(e) => console.error('[Inventory] 图片加载失败:', e)}
              />
              <View className={styles.plantInfo}>
                <View className={styles.plantHeader}>
                  <Text className={styles.plantName}>{plant.name}</Text>
                  {plant.quantity <= plant.minQuantity && (
                    <Text className={styles.outOfStockTag}>
                      {plant.quantity === 0 ? '已缺货' : '库存不足'}
                    </Text>
                  )}
                </View>
                <Text className={styles.plantSpec}>{plant.spec} · {plant.species}</Text>
                <Text className={styles.plantLocation}>📍 {plant.location}</Text>
                <View className={styles.plantFooter}>
                  <Text className={styles.price}>
                    <Text className={styles.priceLabel}>¥</Text>{plant.sellingPrice}
                  </Text>
                  <Text className={styles.quantity}>
                    库存: <Text className={classnames(styles.quantityValue, getQuantityClass(plant))}>{plant.quantity}</Text>
                  </Text>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <Button className={styles.addBtn} onClick={handleAdd}>+</Button>

      {showAddModal && (
        <View className={styles.modalOverlay} onClick={() => setShowAddModal(false)}>
          <View className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <Text className={styles.modalTitle}>{editMode ? '编辑植物' : '添加植物'}</Text>

            <View className={styles.formItem}>
              <Text className={styles.label}>植物名称 *</Text>
              <Input
                className={styles.input}
                placeholder="如：绿萝"
                value={formData.name}
                onInput={(e) => handleInputChange('name', e.detail.value)}
              />
            </View>

            <View className={styles.formItem}>
              <Text className={styles.label}>学名</Text>
              <Input
                className={styles.input}
                placeholder="如：Epipremnum aureum"
                value={formData.species}
                onInput={(e) => handleInputChange('species', e.detail.value)}
              />
            </View>

            <View className={styles.formItem}>
              <Text className={styles.label}>规格 *</Text>
              <Input
                className={styles.input}
                placeholder="如：15cm盆径"
                value={formData.spec}
                onInput={(e) => handleInputChange('spec', e.detail.value)}
              />
            </View>

            <View className={styles.formItem}>
              <View className={styles.inputRow}>
                <View className={styles.inputWrapper}>
                  <Text className={styles.label}>进价</Text>
                  <Input
                    className={styles.input}
                    type="digit"
                    placeholder="0"
                    value={String(formData.purchasePrice)}
                    onInput={(e) => handleInputChange('purchasePrice', e.detail.value)}
                  />
                </View>
                <View className={styles.inputWrapper}>
                  <Text className={styles.label}>售价</Text>
                  <Input
                    className={styles.input}
                    type="digit"
                    placeholder="0"
                    value={String(formData.sellingPrice)}
                    onInput={(e) => handleInputChange('sellingPrice', e.detail.value)}
                  />
                </View>
              </View>
            </View>

            <View className={styles.formItem}>
              <Text className={styles.label}>摆放位置</Text>
              <Input
                className={styles.input}
                placeholder="如：A区-01架"
                value={formData.location}
                onInput={(e) => handleInputChange('location', e.detail.value)}
              />
            </View>

            <View className={styles.formItem}>
              <View className={styles.inputRow}>
                <View className={styles.inputWrapper}>
                  <Text className={styles.label}>当前数量</Text>
                  <Input
                    className={styles.input}
                    type="number"
                    placeholder="0"
                    value={String(formData.quantity)}
                    onInput={(e) => handleInputChange('quantity', e.detail.value)}
                  />
                </View>
                <View className={styles.inputWrapper}>
                  <Text className={styles.label}>预警数量</Text>
                  <Input
                    className={styles.input}
                    type="number"
                    placeholder="5"
                    value={String(formData.minQuantity)}
                    onInput={(e) => handleInputChange('minQuantity', e.detail.value)}
                  />
                </View>
              </View>
            </View>

            <View className={styles.formItem}>
              <Text className={styles.label}>条码</Text>
              <Input
                className={styles.input}
                placeholder="扫描或输入条码"
                value={formData.barcode}
                onInput={(e) => handleInputChange('barcode', e.detail.value)}
              />
            </View>

            <View className={styles.modalActions}>
              <Button className={classnames(styles.btn, styles.cancel)} onClick={() => setShowAddModal(false)}>
                取消
              </Button>
              <Button className={classnames(styles.btn, styles.confirm)} onClick={handleFormSubmit}>
                {editMode ? '保存' : '添加'}
              </Button>
            </View>
          </View>
        </View>
      )}

      {showDetailModal && selectedPlant && (
        <View className={styles.modalOverlay} onClick={() => setShowDetailModal(false)}>
          <View className={classnames(styles.modalContent, styles.detailModal)} onClick={(e) => e.stopPropagation()}>
            <View className={styles.detailHeader}>
              <Image
                className={styles.detailImage}
                src={selectedPlant.image}
                mode="aspectFill"
              />
              <View className={styles.detailInfo}>
                <Text className={styles.detailName}>{selectedPlant.name}</Text>
                <Text className={styles.detailSpec}>{selectedPlant.spec}</Text>
                <Text className={styles.detailSpec}>{selectedPlant.species}</Text>
              </View>
            </View>

            <View className={styles.detailGrid}>
              <View className={styles.gridItem}>
                <Text className={styles.gridLabel}>进价</Text>
                <Text className={classnames(styles.gridValue, styles.price)}>¥{selectedPlant.purchasePrice}</Text>
              </View>
              <View className={styles.gridItem}>
                <Text className={styles.gridLabel}>售价</Text>
                <Text className={classnames(styles.gridValue, styles.price)}>¥{selectedPlant.sellingPrice}</Text>
              </View>
              <View className={styles.gridItem}>
                <Text className={styles.gridLabel}>摆放位置</Text>
                <Text className={styles.gridValue}>{selectedPlant.location}</Text>
              </View>
              <View className={styles.gridItem}>
                <Text className={styles.gridLabel}>当前库存</Text>
                <Text className={classnames(styles.gridValue, getQuantityClass(selectedPlant) === styles.zero ? styles.low : '')}>
                  {selectedPlant.quantity}
                </Text>
              </View>
            </View>

            <View className={styles.careSection}>
              <Text className={styles.careTitle}>🌱 养护周期建议</Text>
              <View className={styles.careItems}>
                <View className={styles.careItem}>
                  <Text className={styles.careIcon}>💧</Text>
                  <Text>浇水：每{getCareCycle(selectedPlant.id).watering}天</Text>
                </View>
                <View className={styles.careItem}>
                  <Text className={styles.careIcon}>✂️</Text>
                  <Text>修剪：每{getCareCycle(selectedPlant.id).pruning}天</Text>
                </View>
                <View className={styles.careItem}>
                  <Text className={styles.careIcon}>🪴</Text>
                  <Text>换盆：每{getCareCycle(selectedPlant.id).repotting}天</Text>
                </View>
                <View className={styles.careItem}>
                  <Text className={styles.careIcon}>🌿</Text>
                  <Text>施肥：每{getCareCycle(selectedPlant.id).fertilizing}天</Text>
                </View>
              </View>
            </View>

            <View className={styles.detailActions}>
              <Button className={classnames(styles.btn, styles.edit)} onClick={handleEdit}>编辑</Button>
              <Button className={classnames(styles.btn, styles.delete)} onClick={handleDelete}>删除</Button>
              <Button className={classnames(styles.btn, styles.close)} onClick={() => setShowDetailModal(false)}>关闭</Button>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default InventoryPage;
