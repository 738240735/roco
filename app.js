App({
  onLaunch: function () {
    this.initCloud()
    this.login()
    this.getBackgroundUrl()
  },

  initCloud: function () {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
    } else {
      wx.cloud.init({
        env: 'cloud1-4gjod5pd42c06fa6',
        traceUser: true
      })
    }
  },

  login: function () {
    wx.showLoading({
      title: '登录中...',
      mask: true
    })
    
    const loginTimeout = setTimeout(() => {
      console.error('登录超时')
      wx.hideLoading()
      this.globalData.loginStatus = 'failed'
      wx.showToast({
        title: '登录超时',
        icon: 'none'
      })
      this.notifyLoginSuccess()
    }, 10000)
    
    wx.cloud.callFunction({
      name: 'login',
      success: (res) => {
        clearTimeout(loginTimeout)
        console.log('登录成功:', res.result)
        wx.hideLoading()
        
        if (res.result && res.result.success) {
          if (res.result.user) {
            res.result.user.openid = res.result.openid
          }
          this.globalData.userInfo = res.result.user
          this.globalData.openid = res.result.openid
          this.globalData.loginStatus = 'success'
          this.globalData.isAuthorized = !!(res.result.user && res.result.user.nickName && res.result.user.avatarUrl)
          wx.setStorageSync('userInfo', res.result.user)
          this.notifyLoginSuccess()
        } else {
          console.error('登录返回数据异常:', res.result)
          this.globalData.loginStatus = 'failed'
          wx.showToast({
            title: '登录异常',
            icon: 'none'
          })
          this.notifyLoginSuccess()
        }
      },
      fail: (err) => {
        clearTimeout(loginTimeout)
        console.error('登录失败:', err)
        wx.hideLoading()
        this.globalData.loginStatus = 'failed'
        wx.showToast({
          title: '云函数调用失败',
          icon: 'none'
        })
        this.notifyLoginSuccess()
      }
    })
  },

  notifyLoginSuccess: function () {
    if (this.loginCallbacks && this.loginCallbacks.length > 0) {
      this.loginCallbacks.forEach(callback => {
        try {
          callback({
            userInfo: this.globalData.userInfo,
            openid: this.globalData.openid,
            loginStatus: this.globalData.loginStatus,
            isAuthorized: this.globalData.isAuthorized
          })
        } catch (e) {
          console.error('登录回调执行失败:', e)
        }
      })
      this.loginCallbacks = []
    }
  },

  onLoginSuccess: function (callback) {
    if (this.globalData.loginStatus === 'success') {
      callback({
        userInfo: this.globalData.userInfo,
        openid: this.globalData.openid,
        loginStatus: this.globalData.loginStatus,
        isAuthorized: this.globalData.isAuthorized
      })
    } else {
      if (!this.loginCallbacks) {
        this.loginCallbacks = []
      }
      this.loginCallbacks.push(callback)
    }
  },

  setAuthorized: function (userInfo) {
    this.globalData.userInfo = userInfo
    this.globalData.isAuthorized = !!(userInfo && userInfo.nickName && userInfo.avatarUrl)
    wx.setStorageSync('userInfo', userInfo)
  },

  uploadAvatar: function (tempFilePath) {
    return new Promise((resolve, reject) => {
      const timestamp = Date.now()
      const cloudPath = `avatars/${timestamp}.png`
      
      wx.cloud.uploadFile({
        cloudPath: cloudPath,
        filePath: tempFilePath,
        success: (uploadRes) => {
          resolve(uploadRes.fileID)
        },
        fail: (error) => {
          reject(error)
        }
      })
    })
  },

  getBackgroundUrl: function () {
    this.globalData.backgroundUrl = '/images/91fe8a335cbff774ef0fc37eacf9980e.png'
  },

  globalData: {
    userInfo: null,
    openid: '',
    loginStatus: 'loading',
    isAuthorized: false,
    cloudEnv: 'cloud1-4gjod5pd42c06fa6',
    backgroundUrl: ''
  }
})