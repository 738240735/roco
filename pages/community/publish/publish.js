const { checkAuth } = require('../../../utils/auth.js')

Page({
  data: {
    content: '',
    images: []
  },
  
  onLoad() {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
    if (!checkAuth()) {
      return
    }
  },

  onShareAppMessage() {
    return { title: '洛克精灵通', path: '/pages/community/publish/publish', imageUrl: '' }
  },

  onShareTimeline() {
    return { title: '洛克精灵通', query: '', imageUrl: '' }
  },
  
  onContentChange(e) {
    this.setData({
      content: e.detail.value
    })
  },
  
  uploadImage() {
    if (!checkAuth()) return
    wx.chooseImage({
      count: 9 - this.data.images.length,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePaths = res.tempFilePaths
        this.setData({
          images: [...this.data.images, ...tempFilePaths]
        })
      }
    })
  },
  
  deleteImage(e) {
    const index = e.currentTarget.dataset.index
    const images = this.data.images
    images.splice(index, 1)
    this.setData({
      images: images
    })
  },
  
  submit() {
    if (!checkAuth()) return

    if (!this.data.content) {
      wx.showToast({
        title: '请输入帖子内容',
        icon: 'none'
      })
      return
    }
    
    wx.showLoading({
      title: '发布中...'
    })
    
    setTimeout(() => {
      wx.hideLoading()
      wx.showToast({
        title: '发布成功',
        icon: 'success'
      })
      wx.navigateTo({
        url: '../community'
      })
    }, 1000)
  }
})