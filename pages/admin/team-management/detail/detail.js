Page({
  data: {
    team: {},
    loading: false
  },
  
  onLoad(options) {
    const { id } = options
    if (id) {
      this.loadTeamDetail(id)
    }
  },
  
  // 加载阵容详情
  loadTeamDetail(id) {
    this.setData({ loading: true })
    
    wx.cloud.callFunction({
      name: 'getTeamDetail',
      data: {
        id
      },
      success: res => {
        if (res.result.success) {
          this.setData({
            team: res.result.data,
            loading: false
          })
        } else {
          this.setData({ loading: false })
          wx.showToast({
            title: res.result.message,
            icon: 'none'
          })
        }
      },
      fail: error => {
        console.error('获取阵容详情失败:', error)
        this.setData({ loading: false })
        wx.showToast({
          title: '获取阵容详情失败',
          icon: 'none'
        })
      }
    })
  },
  
  // 格式化时间
  formatDate(dateStr) {
    if (!dateStr) return '未设置'
    const date = new Date(dateStr)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    return `${year}-${month}-${day} ${hours}:${minutes}`
  },
  
  // 返回上一页
  navigateBack() {
    wx.navigateBack()
  },
  
  // 跳转到编辑页面
  navigateToEdit() {
    const id = this.data.team._id
    wx.navigateTo({
      url: '../edit-team/edit-team?id=' + id
    })
  }
})