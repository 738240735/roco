Page({
  data: {
    teams: [],
    loading: false
  },
  
  onLoad() {
    this.loadTeams()
  },
  
  // 加载阵容列表
  loadTeams() {
    this.setData({ loading: true })
    
    wx.cloud.callFunction({
      name: 'getTeams',
      success: res => {
        this.setData({
          teams: res.result.data || [],
          loading: false
        })
      },
      fail: error => {
        console.error('获取阵容列表失败:', error)
        this.setData({ loading: false })
      }
    })
  },
  
  // 跳转到添加阵容页面
  navigateToAdd() {
    wx.navigateTo({
      url: 'add-team/add-team'
    })
  },
  
  // 跳转到编辑阵容页面
  navigateToEdit(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: 'edit-team/edit-team?id=' + id
    })
  },
  
  // 跳转到阵容详情页面
  navigateToDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: 'detail/detail?id=' + id
    })
  },
  
  // 删除阵容
  deleteTeam(e) {
    const id = e.currentTarget.dataset.id
    
    wx.showModal({
      title: '删除确认',
      content: '确定要删除这个阵容吗？',
      success: res => {
        if (res.confirm) {
          wx.cloud.callFunction({
            name: 'deleteTeam',
            data: {
              id
            },
            success: res => {
              if (res.result.success) {
                wx.showToast({
                  title: '删除成功',
                  icon: 'success'
                })
                this.loadTeams()
              } else {
                wx.showToast({
                  title: res.result.message,
                  icon: 'none'
                })
              }
            },
            fail: error => {
              console.error('删除阵容失败:', error)
              wx.showToast({
                title: '删除失败',
                icon: 'none'
              })
            }
          })
        }
      }
    })
  }
})