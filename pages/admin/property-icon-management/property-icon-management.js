Page({
  data: {
    // 属性列表，包含名称和图标（图标路径将由后台上传到云存储）
    properties: [
      { name: '普通', icon: '' },
      { name: '草', icon: '' },
      { name: '火', icon: '' },
      { name: '水', icon: '' },
      { name: '光', icon: '' },
      { name: '地', icon: '' },
      { name: '冰', icon: '' },
      { name: '龙', icon: '' },
      { name: '电', icon: '' },
      { name: '毒', icon: '' },
      { name: '虫', icon: '' },
      { name: '武', icon: '' },
      { name: '翼', icon: '' },
      { name: '萌', icon: '' },
      { name: '幽', icon: '' },
      { name: '恶', icon: '' },
      { name: '机械', icon: '' },
      { name: '幻', icon: '' },
      { name: '首领', icon: '' }
    ]
  },

  onLoad() {
    this.loadPropertyIcons()
  },

  // 加载属性图标（从数据库获取）
  loadPropertyIcons() {
    wx.showLoading({ title: '加载中...' })
    
    // 调用云函数获取已保存的属性图标信息
    wx.cloud.callFunction({
      name: 'getPropertyIcons',
      success: (res) => {
        wx.hideLoading()
        if (res.result.success) {
          const propertyIcons = res.result.data
          
          // 更新属性图标的路径
          const properties = [...this.data.properties]
          propertyIcons.forEach(iconInfo => {
            const index = properties.findIndex(p => p.name === iconInfo.name)
            if (index !== -1) {
              properties[index].icon = iconInfo.icon
            }
          })
          
          this.setData({
            properties
          })
        }
      },
      fail: (err) => {
        console.error('加载属性图标失败', err)
        wx.hideLoading()
      }
    })
  },

  // 选择图片
  chooseImage(e) {
    const index = e.currentTarget.dataset.index
    
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePaths = res.tempFilePaths
        this.uploadImage(tempFilePaths[0], index)
      }
    })
  },

  // 上传图片到云存储
  uploadImage(tempFilePath, index) {
    wx.showLoading({ title: '上传中...' })
    
    const propertyName = this.data.properties[index].name
    const cloudPath = 'property-icons/' + propertyName + Date.now() + tempFilePath.match(/\.[^.]+$/)[0]
    
    wx.cloud.uploadFile({
      cloudPath,
      filePath: tempFilePath,
      success: (res) => {
        wx.hideLoading()
        
        // 更新属性图标的路径
        const properties = [...this.data.properties]
        properties[index].icon = res.fileID
        this.setData({
          properties
        })
        
        wx.showToast({ title: '上传成功', icon: 'success' })
      },
      fail: (err) => {
        console.error('上传图片失败', err)
        wx.hideLoading()
        wx.showToast({ title: '上传失败', icon: 'none' })
      }
    })
  },

  // 保存所有修改
  saveProperties() {
    wx.showLoading({ title: '保存中...' })
    
    console.log('准备保存属性图标:', this.data.properties)
    
    // 调用云函数将属性图标信息保存到数据库
    wx.cloud.callFunction({
      name: 'savePropertyIcons',
      data: {
        properties: this.data.properties
      },
      success: (res) => {
        console.log('保存属性图标成功:', res)
        wx.hideLoading()
        if (res.result.success) {
          wx.showToast({ title: '保存成功', icon: 'success' })
        } else {
          console.error('保存属性图标失败:', res.result.message)
          wx.showToast({ title: '保存失败: ' + (res.result.message || '未知错误'), icon: 'none' })
        }
      },
      fail: (err) => {
        console.error('保存属性图标失败:', err)
        wx.hideLoading()
        wx.showToast({ title: '保存失败: ' + err.errMsg, icon: 'none' })
      }
    })
  }
})