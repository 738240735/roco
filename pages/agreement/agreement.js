Page({
  onLoad() {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
  },
  
  onShow() {
    // 页面显示时的操作
  },

  onShareAppMessage() {
    return { title: '洛克精灵通', path: '/pages/agreement/agreement', imageUrl: '' }
  },

  onShareTimeline() {
    return { title: '洛克精灵通', query: '', imageUrl: '' }
  }
})