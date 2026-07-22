const checkAuth = (options = {}) => {
  const { redirect = true, showToast = true } = options
  const app = getApp()
  
  if (!app.globalData.userInfo) {
    if (showToast) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      })
    }
    if (redirect) {
      wx.navigateTo({
        url: '/pages/login/login'
      })
    }
    return false
  }
  
  if (!app.globalData.userInfo.nickName || !app.globalData.userInfo.avatarUrl) {
    if (showToast) {
      wx.showToast({
        title: '请先完善资料',
        icon: 'none'
      })
    }
    if (redirect) {
      wx.navigateTo({
        url: '/pages/login/login'
      })
    }
    return false
  }
  
  return true
}

const isAuthorized = () => {
  const app = getApp()
  return !!(app.globalData.userInfo && 
            app.globalData.userInfo.nickName && 
            app.globalData.userInfo.avatarUrl)
}

module.exports = {
  checkAuth,
  isAuthorized
}