const { checkAuth } = require('../../utils/auth.js')

Page({
  data: {
    imagePath: '',
    cloudUrl: '',
    uploading: false
  },
  
  onLoad() {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
    if (!checkAuth()) {
      return
    }
  },

  onShareAppMessage() {
    return { title: '洛克精灵通', path: '/pages/upload-background/upload-background', imageUrl: '' }
  },

  onShareTimeline() {
    return { title: '洛克精灵通', query: '', imageUrl: '' }
  },
  
  chooseImage() {
    if (!checkAuth()) return
    wx.chooseImage({
      count: 1,
      sizeType: ['original', 'compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({
          imagePath: res.tempFilePaths[0]
        })
        console.log('选择的图片路径:', res.tempFilePaths[0])
      }
    })
  },
  
  uploadImage() {
    if (!checkAuth()) return

    if (!this.data.imagePath) {
      wx.showToast({ title: '请先选择图片', icon: 'none' })
      return
    }
    
    this.setData({ uploading: true })
    wx.showToast({ title: '正在上传...', icon: 'loading', duration: 10000 })
    
    const fileName = 'background/' + Date.now() + '.png'
    
    wx.cloud.uploadFile({
      cloudPath: fileName,
      filePath: this.data.imagePath,
      success: (res) => {
        console.log('上传成功:', res)
        this.getFileUrl(res.fileID)
      },
      fail: (err) => {
        console.error('上传失败:', err)
        wx.showToast({ title: '上传失败', icon: 'none' })
        this.setData({ uploading: false })
      }
    })
  },
  
  getFileUrl(fileID) {
    wx.cloud.getTempFileURL({
      fileList: [fileID],
      success: (res) => {
        console.log('获取文件链接成功:', res)
        const cloudUrl = res.fileList[0].tempFileURL
        this.setData({
          cloudUrl: cloudUrl,
          uploading: false
        })
        wx.showToast({ title: '上传成功', icon: 'success' })
        
        wx.setClipboardData({
          data: cloudUrl,
          success: () => {
            wx.showToast({ title: '链接已复制到剪贴板', icon: 'success' })
          }
        })
      },
      fail: (err) => {
        console.error('获取文件链接失败:', err)
        wx.showToast({ title: '获取链接失败', icon: 'none' })
        this.setData({ uploading: false })
      }
    })
  },
  
  useDefaultImage() {
    const defaultImagePath = 'images/91fe8a335cbff774ef0fc37eacf9980e.png'
    this.setData({ imagePath: defaultImagePath })
    console.log('使用默认图片:', defaultImagePath)
  }
})