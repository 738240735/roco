Page({
  data: {
    account: '',
    password: ''
  },
  
  onLoad() {
  },
  
  onAccountChange(e) {
    this.setData({
      account: e.detail.value
    })
  },
  
  onPasswordChange(e) {
    this.setData({
      password: e.detail.value
    })
  },
  
  login() {
    const { account, password } = this.data
    
    if (!account) {
      wx.showToast({
        title: '请输入账号',
        icon: 'none'
      })
      return
    }
    
    if (!password) {
      wx.showToast({
        title: '请输入密码',
        icon: 'none'
      })
      return
    }
    
    if (account === 'admin' && password === 'admin123') {
      wx.showLoading({
        title: '登录中...'
      })
      
      const app = getApp()
      app.loginReady.then(() => {
        wx.cloud.callFunction({
          name: 'updateAdminStatus',
          data: {
            isAdmin: true
          },
          success: (res) => {
            wx.hideLoading()
            if (res.result.success) {
              const userInfo = app.globalData.userInfo
              userInfo.isAdmin = true
              app.globalData.userInfo = userInfo
              wx.setStorageSync('userInfo', userInfo)
              
              wx.showToast({
                title: '登录成功',
                icon: 'success'
              })
              
              setTimeout(() => {
                wx.navigateTo({
                  url: '/pages/admin/admin'
                })
              }, 1000)
            } else {
              wx.showToast({
                title: '登录失败：' + res.result.error,
                icon: 'none'
              })
            }
          },
          fail: (error) => {
            wx.hideLoading()
            wx.showToast({
              title: '登录失败：' + error.message,
              icon: 'none'
            })
          }
        })
      })
    } else {
      wx.showToast({
        title: '账号或密码错误',
        icon: 'none'
      })
    }
  }
})