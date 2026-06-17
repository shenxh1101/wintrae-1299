export default defineAppConfig({
  pages: [
    'pages/inventory/index',
    'pages/maintenance/index',
    'pages/customer/index',
    'pages/calendar/index',
    'pages/statistics/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#2E7D32',
    navigationBarTitleText: '植物管家',
    navigationBarTextStyle: 'white'
  },
  tabBar: {
    color: '#86909C',
    selectedColor: '#2E7D32',
    backgroundColor: '#FFFFFF',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/inventory/index',
        text: '库存'
      },
      {
        pagePath: 'pages/maintenance/index',
        text: '养护'
      },
      {
        pagePath: 'pages/customer/index',
        text: '客户'
      },
      {
        pagePath: 'pages/calendar/index',
        text: '日历'
      },
      {
        pagePath: 'pages/statistics/index',
        text: '统计'
      }
    ]
  }
})
