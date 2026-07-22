Page({
  data: {
    helpItems: [
      { id: 1, isOpen: false }
    ]
  },
  
  onLoad() {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
  },

  onShareAppMessage() {
    return { title: '洛克精灵通', path: '/pages/help/help', imageUrl: '' }
  },

  onShareTimeline() {
    return { title: '洛克精灵通', query: '', imageUrl: '' }
  },
  
  // 切换帮助项的展开/收起状态
  toggleHelp(e) {
    const id = e.currentTarget.dataset.id
    const helpItems = this.data.helpItems
    
    helpItems[id - 1].isOpen = !helpItems[id - 1].isOpen
    
    this.setData({
      helpItems: helpItems
    })
  }
})