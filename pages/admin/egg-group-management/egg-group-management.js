Page({
  data: {
    loading: true,
    eggGroups: [],
    editingGroup: null,
    showEditModal: false,
    newGroupName: '',
    newPokemons: ''
  },

  onLoad() {
    this.loadEggGroups()
  },

  // 加载蛋组数据
  loadEggGroups() {
    this.setData({ loading: true })
    wx.cloud.callFunction({
      name: 'manageEggGroups',
      data: { action: 'getAll' },
      success: (res) => {
        console.log('获取蛋组数据:', res)
        if (res.result.success) {
          this.setData({
            eggGroups: res.result.data,
            loading: false
          })
        } else {
          this.setData({ loading: false })
          wx.showToast({ title: res.result.message || '加载失败', icon: 'none' })
        }
      },
      fail: (err) => {
        console.error('加载蛋组失败:', err)
        this.setData({ loading: false })
        wx.showToast({ title: '网络错误，请重试', icon: 'none' })
      }
    })
  },

  // 打开编辑模态框
  openEditModal(e) {
    const group = e.currentTarget.dataset.group
    this.setData({
      editingGroup: group,
      newGroupName: group.name,
      newPokemons: group.pokemons.join(','),
      showEditModal: true
    })
  },

  // 关闭编辑模态框
  closeEditModal() {
    this.setData({
      showEditModal: false,
      editingGroup: null,
      newGroupName: '',
      newPokemons: ''
    })
  },

  // 输入标题
  onGroupNameInput(e) {
    this.setData({ newGroupName: e.detail.value })
  },

  // 输入精灵列表
  onPokemonsInput(e) {
    this.setData({ newPokemons: e.detail.value })
  },

  // 保存修改
  saveEdit() {
    const { editingGroup, newGroupName, newPokemons } = this.data
    
    if (!newGroupName.trim()) {
      wx.showToast({ title: '请输入蛋组名称', icon: 'none' })
      return
    }
    
    const pokemons = newPokemons.split(',').map(p => p.trim()).filter(p => p)
    
    console.log('准备更新蛋组:', {
      editingGroup: editingGroup,
      newGroupName: newGroupName.trim(),
      pokemons: pokemons
    })
    
    this.setData({ loading: true })
    wx.cloud.callFunction({
      name: 'manageEggGroups',
      data: {
        action: 'update',
        id: editingGroup._id,
        data: {
          name: newGroupName.trim(),
          pokemons: pokemons
        }
      },
      success: (res) => {
        console.log('更新蛋组成功:', res)
        this.setData({ loading: false })
        if (res.result.success) {
          wx.showToast({ title: '更新成功', icon: 'success' })
          this.closeEditModal()
          this.loadEggGroups()
        } else {
          console.error('更新蛋组失败:', res.result)
          wx.showToast({ title: res.result.message || '更新失败', icon: 'none' })
        }
      },
      fail: (err) => {
        console.error('更新蛋组失败:', err)
        this.setData({ loading: false })
        wx.showToast({ title: '网络错误，请重试', icon: 'none' })
      }
    })
  },

  // 删除蛋组
  deleteEggGroup(e) {
    const group = e.currentTarget.dataset.group
    wx.showModal({
      title: '确认删除',
      content: `确定要删除蛋组「${group.name}」吗？`,
      success: (res) => {
        if (res.confirm) {
          this.setData({ loading: true })
          wx.cloud.callFunction({
            name: 'manageEggGroups',
            data: {
              action: 'delete',
              id: group._id
            },
            success: (res) => {
              console.log('删除蛋组成功:', res)
              this.setData({ loading: false })
              if (res.result.success) {
                wx.showToast({ title: '删除成功', icon: 'success' })
                this.loadEggGroups()
              } else {
                wx.showToast({ title: res.result.message || '删除失败', icon: 'none' })
              }
            },
            fail: (err) => {
              console.error('删除蛋组失败:', err)
              this.setData({ loading: false })
              wx.showToast({ title: '网络错误，请重试', icon: 'none' })
            }
          })
        }
      }
    })
  },

  // 初始化蛋组数据
  initEggGroups() {
    wx.showModal({
      title: '初始化数据',
      content: '确定要初始化蛋组数据吗？这将覆盖现有的数据。',
      success: (res) => {
        if (res.confirm) {
          this.setData({ loading: true })
          wx.cloud.callFunction({
            name: 'manageEggGroups',
            data: { action: 'init' },
            success: (res) => {
              console.log('初始化蛋组成功:', res)
              this.setData({ loading: false })
              if (res.result.success) {
                wx.showToast({ title: '初始化成功', icon: 'success' })
                this.loadEggGroups()
              } else {
                wx.showToast({ title: res.result.message || '初始化失败', icon: 'none' })
              }
            },
            fail: (err) => {
              console.error('初始化蛋组失败:', err)
              this.setData({ loading: false })
              wx.showToast({ title: '网络错误，请重试', icon: 'none' })
            }
          })
        }
      }
    })
  },

  // 重新加载
  reload() {
    this.loadEggGroups()
  },

  // 空方法，用于阻止事件冒泡
  noop() {
    // 空方法，什么都不做
  }
})