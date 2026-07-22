const { checkAuth } = require('../../utils/auth.js')

Page({
  data: {
    banners: [
      { id: 1, image: '' },
      { id: 2, image: '' },
      { id: 3, image: '' }
    ],
    news: [],
    guides: []
  },
  
  formatDate(dateStr) {
    const date = new Date(dateStr)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    return `${year}-${month}-${day} ${hours}:${minutes}`
  },
  
  async processCoverImages(items) {
    const itemsWithCover = items.filter(item => item.coverImage && item.coverImage.startsWith('cloud://'))
    
    if (itemsWithCover.length === 0) {
      return items
    }
    
    const fileList = itemsWithCover.map(item => item.coverImage)
    
    try {
      const res = await wx.cloud.getTempFileURL({ fileList })
      
      if (res.fileList) {
        const tempUrlMap = {}
        res.fileList.forEach(item => {
          if (item.tempFileURL) {
            tempUrlMap[item.fileID] = item.tempFileURL
          }
        })
        
        return items.map(item => {
          if (item.coverImage && item.coverImage.startsWith('cloud://') && tempUrlMap[item.coverImage]) {
            return { ...item, coverImage: tempUrlMap[item.coverImage] }
          }
          return item
        })
      }
    } catch (err) {
      console.error('获取封面图临时链接失败:', err)
    }
    
    return items
  },
  
  onLoad() {
    this.loadData()
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
  },
  
  loadData() {
    wx.showLoading({ title: '加载中...' })
    let completedRequests = 0
    const totalRequests = 3
    
    const onRequestComplete = () => {
      completedRequests++
      if (completedRequests === totalRequests) {
        wx.hideLoading()
      }
    }
    
    wx.cloud.callFunction({
      name: 'getBanners',
      success: (res) => {
        if (res.result.success) {
          let banners = res.result.data
          const fileList = banners.map(item => item.image).filter(url => url && url.startsWith('cloud://'))
          
          if (fileList.length > 0) {
            wx.cloud.getTempFileURL({
              fileList: fileList,
              success: (res) => {
                if (res.fileList) {
                  const tempUrlMap = {}
                  res.fileList.forEach(item => {
                    if (item.tempFileURL) {
                      tempUrlMap[item.fileID] = item.tempFileURL
                    }
                  })
                  const updatedBanners = banners.map(item => {
                    if (item.image && item.image.startsWith('cloud://') && tempUrlMap[item.image]) {
                      return { ...item, image: tempUrlMap[item.image] }
                    }
                    return item
                  })
                  this.setData({ banners: updatedBanners })
                } else {
                  this.setData({ banners })
                }
              },
              fail: () => {
                this.setData({ banners })
              }
            })
          } else {
            this.setData({ banners })
          }
        }
        onRequestComplete()
      },
      fail: onRequestComplete
    })
    
    wx.cloud.callFunction({
      name: 'getArticles',
      data: { type: 'news' },
      success: async (res) => {
        if (res.result.success) {
          let news = res.result.data.list.map(item => ({
            ...item,
            author: '管理员',
            date: item.date ? this.formatDate(item.date) : ''
          }))
          
          const updatedNews = await this.processCoverImages(news)
          this.setData({ news: updatedNews })
        }
        onRequestComplete()
      },
      fail: () => {
        onRequestComplete()
      }
    })
    
    wx.cloud.callFunction({
      name: 'getArticles',
      data: { type: 'guide' },
      success: async (res) => {
        if (res.result.success) {
          let guides = res.result.data.list.map(item => ({
            ...item,
            author: '管理员',
            date: item.date ? this.formatDate(item.date) : ''
          }))
          
          const updatedGuides = await this.processCoverImages(guides)
          this.setData({ guides: updatedGuides })
        }
        onRequestComplete()
      },
      fail: () => {
        onRequestComplete()
      }
    })
  },
  
  navigateToPokedex() {
    if (!checkAuth()) return
    wx.navigateTo({ url: '../toolbox/pokedex/pokedex' })
  },
  
  navigateToCalculator() {
    if (!checkAuth()) return
    wx.navigateTo({ url: '../toolbox/calculator/calculator' })
  },
  
  navigateToTeamBuilder() {
    if (!checkAuth()) return
    wx.navigateTo({ url: '../toolbox/team-builder/team-builder' })
  },
  
  navigateToGuide() {
    if (!checkAuth()) return
    wx.navigateTo({ url: '../guide/guide' })
  },
  
  navigateToNewsDetail(e) {
    if (!checkAuth()) return
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '../guide/detail/detail?id=' + id })
  },
  
  navigateToGuideDetail(e) {
    if (!checkAuth()) return
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '../guide/detail/detail?id=' + id })
  },
  
  navigateToDetail(e) {
    if (!checkAuth()) return
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '../guide/detail/detail?id=' + id })
  },
  
  navigateToMore() {
    if (!checkAuth()) return
    wx.navigateTo({ url: '../guide/guide?type=news' })
  },
  
  navigateToMoreGuides() {
    if (!checkAuth()) return
    wx.navigateTo({ url: '../guide/guide?type=guide' })
  },
  
  onPullDownRefresh() {
    this.loadData()
    setTimeout(() => wx.stopPullDownRefresh(), 1000)
  },
  
  onShareAppMessage() {
    return { title: '洛克精灵通 - 精彩内容', path: '/pages/index/index', imageUrl: '' }
  },
  
  onShareTimeline() {
    return { title: '洛克精灵通 - 精彩内容', query: '', imageUrl: '' }
  }
})