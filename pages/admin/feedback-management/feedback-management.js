Page({
  data: {
    feedbacks: [],
    loading: false,
    page: 1,
    pageSize: 20,
    total: 0,
    totalPages: 0
  },
  
  onLoad() {
    this.loadFeedbacks()
  },
  
  // 加载反馈列表
  loadFeedbacks() {
    const { page, pageSize } = this.data
    
    this.setData({ loading: true })
    
    wx.cloud.callFunction({
      name: 'getFeedbacks',
      data: {
        page,
        pageSize
      },
      success: res => {
        if (res.result.success) {
          const { list, total } = res.result.data
          const totalPages = Math.ceil(total / pageSize)
          
          this.setData({
            feedbacks: list,
            total,
            totalPages,
            loading: false
          })
        } else {
          wx.showToast({ title: res.result.message, icon: 'none' })
          this.setData({ loading: false })
        }
      },
      fail: error => {
        console.error('加载反馈列表失败:', error)
        wx.showToast({ title: '加载失败，请稍后重试', icon: 'none' })
        this.setData({ loading: false })
      }
    })
  },
  
  // 上一页
  prevPage() {
    const { page } = this.data
    if (page > 1) {
      this.setData({ page: page - 1 })
      this.loadFeedbacks()
    }
  },
  
  // 下一页
  nextPage() {
    const { page, totalPages } = this.data
    if (page < totalPages) {
      this.setData({ page: page + 1 })
      this.loadFeedbacks()
    }
  },
  
  // 格式化时间
  formatTime(timeString) {
    const date = new Date(timeString)
    const year = date.getFullYear()
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const day = date.getDate().toString().padStart(2, '0')
    const hours = date.getHours().toString().padStart(2, '0')
    const minutes = date.getMinutes().toString().padStart(2, '0')
    
    return `${year}-${month}-${day} ${hours}:${minutes}`
  }
})