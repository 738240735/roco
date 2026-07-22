const { checkAuth } = require('../../utils/auth.js')

Component({
  properties: {},

  data: {
    showFeedbackModal: false,
    feedbackTypes: ['功能建议', 'bug反馈', '阵容搭配反馈', '其他'],
    feedbackType: '功能建议',
    content: '',
    contact: ''
  },

  methods: {
    toggleFeedbackModal() {
      if (!checkAuth()) {
        return
      }
      this.setData({
        showFeedbackModal: !this.data.showFeedbackModal
      })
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
          if (res.result.success) {
            wx.showToast({ title: '提交成功', icon: 'success' })
            this.setData({
              feedbackType: '功能建议',
              content: '',
              contact: ''
            })
            setTimeout(() => {
              this.toggleFeedbackModal()
            }, 2000)
          } else {
            wx.showToast({ title: res.result.message, icon: 'none' })
          }
        },
        fail: error => {
          wx.hideLoading()
          wx.showToast({ title: '提交失败，请稍后重试', icon: 'none' })
        }
      })
    }
  }
})