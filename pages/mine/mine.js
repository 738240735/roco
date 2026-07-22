const app = getApp()
const { checkAuth } = require('../../utils/auth.js')

Page({
  data: {
    userInfo: null,
    openid: '',
    loginStatus: 'loading',
    isAdmin: false,
    isInAdminWhitelist: false,
    adminWhitelist: [
      'o6y1i3TbBSugifx2nsnQyB6phv_0',
      'admin_openid_2'
    ],
    menuList: [
      { id: 1, name: '我的晒图', icon: '📷', url: '/pages/mine/my-shows/my-shows' }
    ]
  },

  onLoad: function () {
    this.initPage()
    this.enableShare()
  },
  
  enableShare() {
    wx.showShareMenu({
      menus: ['shareAppMessage', 'shareTimeline'],
      success: () => {
        console.log('分享菜单启用成功')
      },
      fail: (err) => {
        console.error('分享菜单启用失败:', err)
      }
    })
  },

  onShow: function () {
    this.refreshData()
  },

  onUnload: function () {
    this.cleanup()
  },

  initPage: function () {
    this.bindLoginEvent()
    this.loadUserInfo()
    
    setTimeout(() => {
      this.loadUserInfo()
    }, 3000)
  },

  refreshData: function () {
    this.reloadUserInfo()
  },

  reloadUserInfo: function () {
    const app = getApp()
    wx.cloud.callFunction({
      name: 'login',
      success: (res) => {
        if (res.result && res.result.success) {
          if (res.result.user) {
            res.result.user.openid = res.result.openid
          }
          app.globalData.userInfo = res.result.user
          app.globalData.openid = res.result.openid
          this.updatePageData(res.result.user, res.result.openid)
        }
      },
      fail: () => {
        this.loadUserInfo()
      }
    })
  },

  bindLoginEvent: function () {
    const app = getApp()
    app.onLoginSuccess(this.handleLoginSuccess.bind(this))
  },

  cleanup: function () {
    const app = getApp()
    if (app.loginCallbacks) {
      app.loginCallbacks = app.loginCallbacks.filter(cb => cb !== this.handleLoginSuccess)
    }
  },

  loadUserInfo: function () {
    const app = getApp()
    
    if (app.globalData.loginStatus === 'success') {
      this.updatePageData(app.globalData.userInfo, app.globalData.openid)
    } else if (app.globalData.loginStatus === 'failed') {
      this.setData({
        loginStatus: 'failed',
        userInfo: null,
        openid: ''
      })
    }
  },

  handleLoginSuccess: function (data) {
    this.updatePageData(data.userInfo, data.openid)
  },

  updatePageData: function (userInfo, openid) {
    const isInAdminWhitelist = this.data.adminWhitelist.includes(openid || '')
    
    this.setData({
      userInfo: userInfo,
      openid: openid || '',
      loginStatus: 'success',
      isAdmin: userInfo && userInfo.isAdmin || false,
      isInAdminWhitelist: isInAdminWhitelist
    })
  },

  onChooseAvatar: function (e) {
    const { avatarUrl } = e.detail
    
    wx.showLoading({
      title: '上传头像中...'
    })

    app.uploadAvatar(avatarUrl).then((cloudUrl) => {
      this.updateUserProfile({
        avatarUrl: cloudUrl
      })
    }).catch((err) => {
      wx.hideLoading()
      console.error('上传头像失败:', err)
      wx.showToast({
        title: '上传失败',
        icon: 'none'
      })
    })
  },

  onNicknameBlur: function (e) {
    const nickName = e.detail.value.trim()
    if (nickName && nickName !== this.data.userInfo?.nickName) {
      this.updateUserProfile({
        nickName: nickName
      })
    }
  },

  updateUserProfile: function (profileData) {
    const app = getApp()
    
    wx.showLoading({
      title: '更新中...'
    })

    wx.cloud.callFunction({
      name: 'updateUserInfo',
      data: {
        openid: app.globalData.openid,
        nickName: profileData.nickName,
        avatarUrl: profileData.avatarUrl
      },
      success: (res) => {
        wx.hideLoading()
        
        if (res.result && res.result.success) {
          if (!app.globalData.userInfo) {
            app.globalData.userInfo = {}
          }
          
          if (profileData.nickName !== undefined) {
            app.globalData.userInfo.nickName = profileData.nickName
          }
          if (profileData.avatarUrl !== undefined) {
            app.globalData.userInfo.avatarUrl = profileData.avatarUrl
          }
          
          this.updatePageData(app.globalData.userInfo, app.globalData.openid)
          
          wx.showToast({
            title: '更新成功',
            icon: 'success'
          })
        } else {
          wx.showToast({
            title: '更新失败',
            icon: 'none'
          })
        }
      },
      fail: (err) => {
        wx.hideLoading()
        console.error('更新用户信息失败:', err)
        wx.showToast({
          title: '更新失败',
          icon: 'none'
        })
      }
    })
  },

  logout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          const app = getApp()
          app.globalData.userInfo = null
          app.globalData.openid = ''
          app.globalData.loginStatus = 'loading'
          app.globalData.isAuthorized = false
          wx.removeStorageSync('userInfo')

          this.setData({
            userInfo: null,
            openid: '',
            loginStatus: 'loading',
            isAdmin: false,
            isInAdminWhitelist: false
          })

          wx.showToast({
            title: '已退出登录',
            icon: 'success'
          })
          
          app.login()
        }
      }
    })
  },

  navigateToMenu(e) {
    const url = e.currentTarget.dataset.url
    if (!checkAuth()) return
    wx.navigateTo({ url })
  },

  navigateToAdminLogin() {
    if (!checkAuth()) return
    wx.navigateTo({
      url: '/pages/admin/login/login'
    })
  },
  
  navigateToAdmin() {
    if (!checkAuth()) return
    if (!this.data.isAdmin) {
      wx.showToast({
        title: '无权限访问',
        icon: 'none'
      })
      return
    }
    wx.navigateTo({
      url: '/pages/admin/admin'
    })
  },

  navigateToAbout() {
    if (!checkAuth()) return
    wx.navigateTo({
      url: '/pages/about/about'
    })
  },

  navigateToHelp() {
    if (!checkAuth()) return
    wx.navigateTo({
      url: '/pages/help/help'
    })
  },

  retryLogin: function () {
    const app = getApp()
    this.setData({
      loginStatus: 'loading'
    })
    app.login()
  },

  onPullDownRefresh() {
    this.reloadUserInfo()
    setTimeout(() => {
      wx.stopPullDownRefresh()
    }, 1000)
  },

  onShareAppMessage() {
    return {
      title: '洛克精灵通 - 我的',
      path: '/pages/mine/mine',
      imageUrl: ''
    }
  },

  onShareTimeline() {
    return {
      title: '洛克精灵通 - 我的',
      query: '',
      imageUrl: ''
    }
  }
})