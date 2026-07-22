Page({
  data: {
    isAgree: false,
    avatarUrl: '',
    nickName: '',
    isSubmitting: false,
    canSubmit: false
  },

  onLoad() {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
    const app = getApp()
    app.onLoginSuccess((data) => {
      if (data.isAuthorized) {
        wx.navigateBack()
      } else if (data.userInfo) {
        if (data.userInfo.avatarUrl) {
          this.setData({ avatarUrl: data.userInfo.avatarUrl })
        }
        if (data.userInfo.nickName) {
          this.setData({ nickName: data.userInfo.nickName })
        }
        this.checkSubmit()
      }
    })
  },

  onShareAppMessage() {
    return { title: '洛克精灵通', path: '/pages/login/login', imageUrl: '' }
  },

  onShareTimeline() {
    return { title: '洛克精灵通', query: '', imageUrl: '' }
  },

  onAgreeChange(e) {
    this.setData({
      isAgree: e.detail.value.length > 0
    })
    this.checkSubmit()
  },

  onChooseAvatar(e) {
    const { avatarUrl } = e.detail
    this.setData({
      avatarUrl: avatarUrl
    })
    this.checkSubmit()
  },

  onNicknameInput(e) {
    this.setData({
      nickName: e.detail.value.trim()
    })
    this.checkSubmit()
  },

  checkSubmit() {
    const { isAgree, avatarUrl, nickName } = this.data
    this.setData({
      canSubmit: isAgree && avatarUrl && nickName
    })
  },

  submitAuth() {
    if (!this.data.canSubmit) {
      wx.showToast({
        title: '请完善头像和昵称',
        icon: 'none'
      })
      return
    }

    wx.showLoading({
      title: '提交中...'
    })

    this.setData({ isSubmitting: true })

    const app = getApp()
    const currentUser = app.globalData.userInfo

    app.uploadAvatar(this.data.avatarUrl).then((cloudUrl) => {
      const updatedInfo = {
        ...currentUser,
        nickName: this.data.nickName,
        avatarUrl: cloudUrl
      }

      if (currentUser && currentUser.openid) {
        wx.cloud.callFunction({
          name: 'updateUserInfo',
          data: {
            openid: currentUser.openid,
            nickName: this.data.nickName,
            avatarUrl: cloudUrl
          },
          success: () => {
            this.handleSuccess(updatedInfo)
          },
          fail: () => {
            this.handleSuccess(updatedInfo)
          }
        })
      } else {
        this.handleSuccess(updatedInfo)
      }
    }).catch(() => {
      wx.hideLoading()
      this.setData({ isSubmitting: false })
      wx.showToast({
        title: '头像上传失败',
        icon: 'none'
      })
    })
  },

  handleSuccess(userInfo) {
    const app = getApp()
    app.setAuthorized(userInfo)

    wx.hideLoading()
    wx.showToast({
      title: '资料完善成功',
      icon: 'success'
    })
    setTimeout(() => {
      wx.navigateBack()
    }, 1500)
  },

  viewAgreement() {
    wx.navigateTo({
      url: '/pages/agreement/agreement'
    })
  },

  viewPrivacy() {
    wx.navigateTo({
      url: '/pages/privacy/privacy'
    })
  }
})