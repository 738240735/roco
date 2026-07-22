const { checkAuth } = require('../../utils/auth.js')

Page({
  data: {
    userInfo: null
  },

  onLoad() {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
    const app = getApp()
    app.onLoginSuccess((data) => {
      if (!checkAuth({ showToast: false })) {
        checkAuth()
        return
      }
      this.loadUserInfo()
    })
  },

  onShareAppMessage() {
    return { title: '洛克精灵通', path: '/pages/profile/profile', imageUrl: '' }
  },

  onShareTimeline() {
    return { title: '洛克精灵通', query: '', imageUrl: '' }
  },

  loadUserInfo() {
    const app = getApp()
    const userInfo = app.globalData.userInfo
    if (userInfo) {
      this.setData({ userInfo })
    } else {
      wx.showToast({
        title: '获取用户信息失败',
        icon: 'none'
      })
    }
  },

  chooseAvatar() {
    if (!checkAuth()) return
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePath = res.tempFilePaths[0]
        
        wx.showLoading({ title: '上传中...' })
        
        const timestamp = Date.now()
        const cloudPath = `avatars/${timestamp}.png`
        
        wx.cloud.uploadFile({
          cloudPath: cloudPath,
          filePath: tempFilePath,
          success: (uploadRes) => {
            wx.hideLoading()
            const userInfo = this.data.userInfo
            userInfo.avatarUrl = uploadRes.fileID
            this.setData({ userInfo })
            wx.showToast({
              title: '头像上传成功',
              icon: 'success'
            })
          },
          fail: (error) => {
            wx.hideLoading()
            console.error('头像上传失败:', error)
            wx.showToast({
              title: '头像上传失败',
              icon: 'none'
            })
          }
        })
      },
      fail: () => {
        wx.showToast({
          title: '取消选择',
          icon: 'none'
        })
      }
    })
  },
  
  saveProfile() {
    if (!checkAuth()) return
    
    wx.showLoading({
      title: '保存中...'
    })
    
    wx.cloud.callFunction({
      name: 'updateUserInfo',
      data: {
        userInfo: this.data.userInfo
      },
      success: (res) => {
        wx.hideLoading()
        if (res.result.success) {
          const app = getApp()
          app.globalData.userInfo = this.data.userInfo
          wx.setStorageSync('userInfo', this.data.userInfo)
          wx.showToast({
            title: '保存成功',
            icon: 'success'
          })
          setTimeout(() => {
            wx.navigateBack()
          }, 1000)
        } else {
          wx.showToast({
            title: '保存失败：' + res.result.error,
            icon: 'none'
          })
        }
      },
      fail: (error) => {
        wx.hideLoading()
        wx.showToast({
          title: '保存失败：' + error.message,
          icon: 'none'
        })
      }
    })
  }
})