const { checkAuth } = require('../../utils/auth.js')

Page({
  data: {
    backgroundUrl: '',
    feedbackTypes: ['功能建议', 'bug反馈', '阵容搭配反馈', '其他'],
    feedbackType: '功能建议',
    content: '',
    contact: ''
  },
  
  onLoad() {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
    if (!checkAuth()) {
      return
    }
    const app = getApp()
    this.setData({
      backgroundUrl: app.globalData.backgroundUrl || '/images/bg.png'
    })
  },

  onShareAppMessage() {
    return { title: '洛克精灵通', path: '/pages/feedback/feedback', imageUrl: '' }
  },

  onShareTimeline() {
    return { title: '洛克精灵通', query: '', imageUrl: '' }
  },
  
  onTypeChange(e) {
    this.setData({
      feedbackType: e.detail.value
    })
  },
  
  onContentChange(e) {
    this.setData({
      content: e.detail.value
    })
  },
  
  onContactChange(e) {
    this.setData({
      contact: e.detail.value
    })
  },
  
  submitFeedback() {
    if (!checkAuth()) return

    const { feedbackType, content, contact } = this.data
    
    if (!content.trim()) {
      wx.showToast({ title: '请输入反馈内容', icon: 'none' })
      return
    }
    
    wx.showLoading({ title: '提交中...' })
    
    wx.cloud.callFunction({
      name: 'submitFeedback',
      data: {
        type: feedbackType,
        content: content,
        contact: contact,
        createdAt: new Date().toISOString()
      },
      success: res => {
        wx.hideLoading()
        console.log('提交反馈成功:', res)
        if (res.result.success) {
          wx.showToast({ title: '提交成功', icon: 'success' })
          this.setData({
            feedbackType: '功能建议',
            content: '',
            contact: ''
          })
          setTimeout(() => {
            wx.navigateBack()
          }, 2000)
        } else {
          wx.showToast({ title: res.result.message, icon: 'none' })
        }
      },
      fail: error => {
        wx.hideLoading()
        console.error('提交反馈失败:', error)
        wx.showToast({ title: '提交失败，请稍后重试', icon: 'none' })
      }
    })
  }
})