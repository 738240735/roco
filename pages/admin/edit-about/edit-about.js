Page({
  data: {
    aboutInfo: {
      appName: '洛克精灵通',
      appDescription: '洛克精灵通是一个为洛克王国玩家提供游戏攻略、工具查询等服务的平台。',
      mission: '为洛克王国玩家提供便捷、安全的服务平台，促进玩家之间的交流与合作，共同构建和谐的游戏社区。',
      contactEmail: 'contact@luoke.com',
      contactQq: '123456789',
      version: 'v1.0.0'
    }
  },

  onLoad() {
    this.loadAboutInfo()
  },

  loadAboutInfo() {
    wx.cloud.callFunction({
      name: 'manageAbout',
      data: { action: 'get' },
      success: (res) => {
        if (res.result.success && res.result.data) {
          this.setData({ aboutInfo: res.result.data })
        }
      },
      fail: (err) => {
        console.error('加载关于我们信息失败:', err)
      }
    })
  },

  onAppNameChange(e) {
    const aboutInfo = { ...this.data.aboutInfo, appName: e.detail.value }
    this.setData({ aboutInfo })
  },

  onAppDescriptionChange(e) {
    const aboutInfo = { ...this.data.aboutInfo, appDescription: e.detail.value }
    this.setData({ aboutInfo })
  },

  onMissionChange(e) {
    const aboutInfo = { ...this.data.aboutInfo, mission: e.detail.value }
    this.setData({ aboutInfo })
  },

  onContactEmailChange(e) {
    const aboutInfo = { ...this.data.aboutInfo, contactEmail: e.detail.value }
    this.setData({ aboutInfo })
  },

  onContactQqChange(e) {
    const aboutInfo = { ...this.data.aboutInfo, contactQq: e.detail.value }
    this.setData({ aboutInfo })
  },

  onVersionChange(e) {
    const aboutInfo = { ...this.data.aboutInfo, version: e.detail.value }
    this.setData({ aboutInfo })
  },

  saveAboutInfo() {
    wx.cloud.callFunction({
      name: 'manageAbout',
      data: {
        action: 'save',
        data: this.data.aboutInfo
      },
      success: (res) => {
        if (res.result.success) {
          wx.showToast({
            title: '保存成功',
            icon: 'success'
          })
          setTimeout(() => {
            wx.navigateBack()
          }, 1000)
        } else {
          wx.showToast({
            title: '保存失败',
            icon: 'none'
          })
        }
      },
      fail: (err) => {
        console.error('保存关于我们信息失败:', err)
        wx.showToast({
          title: '保存失败',
          icon: 'none'
        })
      }
    })
  }
})