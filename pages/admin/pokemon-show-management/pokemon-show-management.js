Page({
  data: {
    showList: [],
    loading: false
  },
  
  onLoad() {
    this.loadShowList()
  },
  
  // 加载晒精灵列表
  loadShowList() {
    this.setData({ loading: true })
    
    wx.cloud.callFunction({
      name: 'managePokemonShow',
      data: {
        action: 'list',
        page: 1,
        pageSize: 100
      }
    }).then(res => {
      if (res.result.success) {
        this.setData({ showList: res.result.data.list })
      } else {
        wx.showToast({ title: res.result.message, icon: 'none' })
      }
    }).catch(err => {
      console.error('获取晒精灵列表失败:', err)
      wx.showToast({ title: '获取列表失败', icon: 'none' })
    }).finally(() => {
      this.setData({ loading: false })
    })
  },
  
  // 删除晒精灵记录
  deleteShow(e) {
    const showId = e.currentTarget.dataset.id
    
    wx.showModal({
      title: '删除确认',
      content: '确定要删除这条晒精灵记录吗？',
      success: (res) => {
        if (res.confirm) {
          this.setData({ loading: true })
          
          wx.cloud.callFunction({
            name: 'managePokemonShow',
            data: {
              action: 'delete',
              showId: showId
            }
          }).then(res => {
            if (res.result.success) {
              wx.showToast({ title: '删除成功', icon: 'success' })
              this.loadShowList()
            } else {
              wx.showToast({ title: res.result.message, icon: 'none' })
            }
          }).catch(err => {
            console.error('删除失败:', err)
            wx.showToast({ title: '删除失败', icon: 'none' })
          }).finally(() => {
            this.setData({ loading: false })
          })
        }
      }
    })
  }
})
