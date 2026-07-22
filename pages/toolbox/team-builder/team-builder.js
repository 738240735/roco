Page({
  data: {
    backgroundUrl: '',
    teams: [],
    loading: false
  },
  
  onLoad() {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
    const app = getApp()
    if (app.globalData.backgroundUrl) {
      this.setData({ backgroundUrl: app.globalData.backgroundUrl })
    }
    this.loadTeams()
  },

  onShareAppMessage() {
    return { title: '洛克精灵通', path: '/pages/toolbox/team-builder/team-builder', imageUrl: '' }
  },

  onShareTimeline() {
    return { title: '洛克精灵通', query: '', imageUrl: '' }
  },
  
  onPullDownRefresh() {
    this.loadTeams()
  },
  
  navigateBack() {
    wx.navigateBack()
  },
  
  loadTeams() {
    this.setData({ loading: true })
    
    wx.cloud.callFunction({
      name: 'getTeams',
      success: res => {
        this.setData({
          teams: res.result.data || [],
          loading: false
        })
        wx.stopPullDownRefresh()
      },
      fail: error => {
        console.error('获取阵容搭配失败:', error)
        this.setData({ loading: false })
        wx.stopPullDownRefresh()
      }
    })
  },
  
  navigateToTeamDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/toolbox/team-detail/team-detail?id=' + id })
  }
})