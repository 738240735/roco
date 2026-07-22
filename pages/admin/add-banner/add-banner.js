Page({
  data: {
    imageUrl: ''
  },

  // 选择图片
  chooseImage() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePaths = res.tempFilePaths
        this.uploadImage(tempFilePaths[0])
      }
    })
  },

  // 上传图片到云存储
  uploadImage(tempFilePath) {
    wx.showLoading({ title: '上传中...' })
    
    const cloudPath = 'banners/' + Date.now() + tempFilePath.match(/\.[^.]+$/)[0]
    
    wx.cloud.uploadFile({
      cloudPath,
      filePath: tempFilePath,
      success: (res) => {
        wx.hideLoading()
        this.setData({
          imageUrl: res.fileID
        })
      },
      fail: (err) => {
        console.error('上传图片失败', err)
        wx.hideLoading()
        wx.showToast({ title: '上传失败', icon: 'none' })
      }
    })
  },

  // 表单提交
  formSubmit(e) {
    const { sort } = e.detail.value
    const { imageUrl } = this.data
    
    // 验证表单
    if (!imageUrl) {
      wx.showToast({ title: '请上传幻灯片图片', icon: 'none' })
      return
    }
    
    wx.showLoading({ title: '提交中...' })
    
    // 调用云函数添加幻灯片
    wx.cloud.callFunction({
      name: 'addBanner',
      data: {
        image: imageUrl,
        sort: parseInt(sort) || 0
      },
      success: (res) => {
        wx.hideLoading()
        if (res.result.success) {
          wx.showToast({ title: '添加成功', icon: 'success' })
          // 返回到管理员页面
          wx.navigateBack()
        } else {
          wx.showToast({ title: '添加失败', icon: 'none' })
        }
      },
      fail: (err) => {
        console.error('添加幻灯片失败', err)
        wx.hideLoading()
        wx.showToast({ title: '添加失败', icon: 'none' })
      }
    })
  }
})