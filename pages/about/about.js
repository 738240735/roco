Page({
  data: {
    aboutInfo: {
      appName: '洛克精灵通',
      appDescription: '洛克精灵通是一个为洛克王国玩家提供游戏攻略、工具查询等服务的平台。',
      mission: '为洛克王国玩家提供便捷、安全的服务平台，促进玩家之间的交流与合作，共同构建和谐的游戏社区。',
      contactEmail: 'contact@luoke.com',
      contactQq: '123456789',
      version: 'v1.0.0'
    },
    loading: false
  },
  
  onLoad() {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
    this.loadAboutInfo()
  },

  onShow() {
    this.loadAboutInfo()
  },

  loadAboutInfo() {
    this.setData({ loading: true })
    wx.cloud.callFunction({
      name: 'manageAbout',
      data: { action: 'get' },
      success: (res) => {
        if (res.result.success && res.result.data) {
          this.setData({ aboutInfo: res.result.data })
        }
        this.setData({ loading: false })
      },
      fail: (err) => {
        console.error('加载关于我们信息失败:', err)
        this.setData({ loading: false })
      }
    })
  },

  onShareAppMessage() {
    return { title: '洛克精灵通 - 关于我们', path: '/pages/about/about', imageUrl: '' }
  },

  onShareTimeline() {
    return { title: '洛克精灵通 - 关于我们', query: '', imageUrl: '' }
  }
})