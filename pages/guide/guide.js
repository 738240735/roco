Page({
  data: {
    guides: [],
    filteredGuides: [],
    currentType: 'guide'
  },
  
  // 格式化时间
  formatDate(dateStr) {
    const date = new Date(dateStr)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    return `${year}-${month}-${day} ${hours}:${minutes}`
  },
  
  onLoad(options) {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
    const type = options?.type || 'guide'
    this.setData({ currentType: type })
    
    // 根据类型设置页面标题
    if (type === 'news') {
      wx.setNavigationBarTitle({ title: '资讯' })
    } else {
      wx.setNavigationBarTitle({ title: '游戏攻略' })
    }
    
    this.loadGuides(type)
  },

  onShareAppMessage() {
    return { title: '洛克精灵通', path: '/pages/guide/guide', imageUrl: '' }
  },

  onShareTimeline() {
    return { title: '洛克精灵通', query: '', imageUrl: '' }
  },
  
  // 加载文章列表
  loadGuides(type) {
    wx.showLoading({ title: '加载中...' })
    wx.cloud.callFunction({
      name: 'getArticles',
      data: { type: type },
      success: (res) => {
        wx.hideLoading()
        if (res.result.success) {
          const guides = res.result.data.list.map(item => {
            // 处理发布者显示
            item.author = '管理员'
            // 处理时间显示
            if (item.date) {
              item.date = this.formatDate(item.date)
            }
            return item
          })
          
          // 处理图片链接
          this.processImageUrls(guides)
        } else {
          wx.showToast({ title: '加载失败', icon: 'none' })
        }
      },
      fail: (err) => {
        wx.hideLoading()
        wx.showToast({ title: '加载失败', icon: 'none' })
      }
    })
  },
  
  // 处理图片链接，将cloud://格式的文件ID转换为临时链接
  processImageUrls(guides) {
    // 收集所有需要获取临时链接的图片（使用coverImage字段，与首页一致）
    const imageUrls = guides.filter(guide => guide.coverImage && guide.coverImage.startsWith('cloud://')).map(guide => guide.coverImage)
    
    if (imageUrls.length === 0) {
      // 没有需要处理的图片，直接设置数据，同时将coverImage赋值给image字段用于显示
      const updatedGuides = guides.map(guide => ({
        ...guide,
        image: guide.coverImage || ''
      }))
      this.setData({
        guides: updatedGuides,
        filteredGuides: updatedGuides
      })
      return
    }
    
    // 获取临时链接
    wx.cloud.getTempFileURL({
      fileList: imageUrls,
      success: (res) => {
        if (res.fileList) {
          // 创建文件ID到临时链接的映射
          const tempUrlMap = {}
          res.fileList.forEach(item => {
            if (item.tempFileURL) {
              tempUrlMap[item.fileID] = item.tempFileURL
            }
          })
          
          // 更新图片链接，将coverImage转换为临时链接并赋值给image字段
          const updatedGuides = guides.map(guide => {
            let imageUrl = guide.coverImage || ''
            if (guide.coverImage && guide.coverImage.startsWith('cloud://') && tempUrlMap[guide.coverImage]) {
              imageUrl = tempUrlMap[guide.coverImage]
            }
            return { ...guide, image: imageUrl }
          })
          
          this.setData({
            guides: updatedGuides,
            filteredGuides: updatedGuides
          })
        } else {
          // 当res.fileList为空时，使用原始数据
          const updatedGuides = guides.map(guide => ({
            ...guide,
            image: guide.coverImage || ''
          }))
          this.setData({
            guides: updatedGuides,
            filteredGuides: updatedGuides
          })
        }
      },
      fail: (err) => {
        console.error('获取图片临时链接失败', err)
        // 失败时，使用原始数据
        const updatedGuides = guides.map(guide => ({
          ...guide,
          image: guide.coverImage || ''
        }))
        this.setData({
          guides: updatedGuides,
          filteredGuides: updatedGuides
        })
      }
    })
  },
  
  // 搜索功能
  onSearch(e) {
    const keyword = e.detail.value
    if (!keyword) {
      this.setData({
        filteredGuides: this.data.guides
      })
      return
    }
    
    const filtered = this.data.guides.filter(guide => {
      return guide.title.includes(keyword) || guide.tags.some(tag => tag.includes(keyword))
    })
    
    this.setData({
      filteredGuides: filtered
    })
  },
  
  // 按标签筛选
  filterByTag(e) {
    const tag = e.currentTarget.dataset.tag
    if (tag === '全部') {
      this.setData({
        filteredGuides: this.data.guides
      })
      return
    }
    
    const filtered = this.data.guides.filter(guide => {
      return guide.tags.includes(tag)
    })
    
    this.setData({
      filteredGuides: filtered
    })
  },
  
  // 导航到文章详情
  navigateToDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: './detail/detail?id=' + id
    })
  },
  
  // 加载更多
  loadMore() {
    // 这里可以实现分页加载逻辑
    wx.showToast({ title: '已加载全部内容', icon: 'none' })
  },

  // 下拉刷新
  onPullDownRefresh() {
    // 重新加载数据
    wx.cloud.callFunction({
      name: 'getArticles',
      data: { type: this.data.currentType },
      success: (res) => {
        wx.hideLoading()
        if (res.result.success) {
          const guides = res.result.data.list.map(item => {
            // 处理发布者显示
            item.author = '管理员'
            // 处理时间显示
            if (item.date) {
              item.date = this.formatDate(item.date)
            }
            return item
          })
          
          // 处理图片链接
          this.processImageUrls(guides)
        } else {
          wx.showToast({ title: '加载失败', icon: 'none' })
        }
        // 数据加载完成后停止下拉刷新
        wx.stopPullDownRefresh()
      },
      fail: (err) => {
        wx.showToast({ title: '加载失败', icon: 'none' })
        // 即使失败也要停止下拉刷新
        wx.stopPullDownRefresh()
      }
    })
  }
})