Page({
  data: {
    loading: true,
    eggData: [],
    editingItem: null,
    showEditModal: false,
    showAddModal: false,
    showBatchModal: false,
    batchText: '',
    newNumber: '',
    newName: '',
    newSizeMin: '',
    newSizeMax: '',
    newWeightMin: '',
    newWeightMax: ''
  },

  onLoad() {
    this.loadEggData()
  },

  loadEggData() {
    this.setData({ loading: true })
    wx.cloud.callFunction({
      name: 'manageEggData',
      data: { action: 'getAll' },
      success: (res) => {
        console.log('获取蛋数据:', res)
        if (res.result.success) {
          this.setData({
            eggData: res.result.data,
            loading: false
          })
        } else {
          this.setData({ loading: false })
          wx.showToast({ title: res.result.message || '加载失败', icon: 'none' })
        }
      },
      fail: (err) => {
        console.error('加载蛋数据失败:', err)
        this.setData({ loading: false })
        wx.showToast({ title: '网络错误，请重试', icon: 'none' })
      }
    })
  },

  openAddModal() {
    this.setData({
      showAddModal: true,
      newNumber: '',
      newName: '',
      newSizeMin: '',
      newSizeMax: '',
      newWeightMin: '',
      newWeightMax: ''
    })
  },

  openEditModal(e) {
    const item = e.currentTarget.dataset.item
    this.setData({
      editingItem: item,
      showEditModal: true,
      newNumber: String(item.number),
      newName: item.name,
      newSizeMin: String(item.sizeMin),
      newSizeMax: String(item.sizeMax),
      newWeightMin: String(item.weightMin),
      newWeightMax: String(item.weightMax)
    })
  },

  closeModal() {
    this.setData({
      showEditModal: false,
      showAddModal: false,
      showBatchModal: false,
      editingItem: null,
      batchText: ''
    })
  },

  openBatchModal() {
    this.setData({
      showBatchModal: true,
      batchText: ''
    })
  },

  onBatchTextInput(e) {
    this.setData({ batchText: e.detail.value })
  },

  parseBatchText(text) {
    const lines = text.trim().split('\n')
    const data = []
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim()
      if (!line) continue
      
      const parts = line.split(/[\t,，]/)
      if (parts.length >= 2) {
        const number = parseInt(parts[0].trim())
        const name = parts[1].trim()
        const sizeMin = parseFloat(parts[2]?.trim()) || 0
        const sizeMax = parseFloat(parts[3]?.trim()) || 0
        const weightMin = parseFloat(parts[4]?.trim()) || 0
        const weightMax = parseFloat(parts[5]?.trim()) || 0
        
        if (number && name) {
          data.push({
            number,
            name,
            sizeMin,
            sizeMax,
            weightMin,
            weightMax
          })
        }
      }
    }
    
    return data
  },

  batchAddEggData() {
    const { batchText } = this.data
    
    if (!batchText.trim()) {
      wx.showToast({ title: '请输入要批量添加的数据', icon: 'none' })
      return
    }

    const data = this.parseBatchText(batchText)
    
    if (data.length === 0) {
      wx.showToast({ title: '未能解析到有效数据', icon: 'none' })
      return
    }

    wx.showModal({
      title: '确认批量添加',
      content: `共解析到 ${data.length} 条数据，确定要批量添加吗？`,
      success: (res) => {
        if (res.confirm) {
          this.setData({ loading: true })
          wx.cloud.callFunction({
            name: 'manageEggData',
            data: {
              action: 'batchAdd',
              data: data
            },
            success: (res) => {
              this.setData({ loading: false })
              if (res.result.success) {
                wx.showToast({ title: res.result.message, icon: 'success' })
                this.closeModal()
                this.loadEggData()
              } else {
                wx.showToast({ title: res.result.message || '批量添加失败', icon: 'none' })
              }
            },
            fail: (err) => {
              console.error('批量添加失败:', err)
              this.setData({ loading: false })
              wx.showToast({ title: '网络错误，请重试', icon: 'none' })
            }
          })
        }
      }
    })
  },

  showBatchFormat() {
    wx.showModal({
      title: '数据格式说明',
      content: '每行一条数据，字段用制表符(Tab)或逗号分隔：\n\n精灵编号\t精灵名称\t最小尺寸\t最大尺寸\t最小重量\t最大重量\n\n示例：\n1\t旋叶虫\t0.04\t0.06\t0.05\t0.10\n2\t星尘虫\t0.06\t0.08\t0.26\t0.33',
      showCancel: false
    })
  },

  onNumberInput(e) {
    this.setData({ newNumber: e.detail.value })
  },

  onNameInput(e) {
    this.setData({ newName: e.detail.value })
  },

  onSizeMinInput(e) {
    this.setData({ newSizeMin: e.detail.value })
  },

  onSizeMaxInput(e) {
    this.setData({ newSizeMax: e.detail.value })
  },

  onWeightMinInput(e) {
    this.setData({ newWeightMin: e.detail.value })
  },

  onWeightMaxInput(e) {
    this.setData({ newWeightMax: e.detail.value })
  },

  addEggData() {
    const { newNumber, newName, newSizeMin, newSizeMax, newWeightMin, newWeightMax } = this.data
    
    if (!newName.trim()) {
      wx.showToast({ title: '请输入精灵名称', icon: 'none' })
      return
    }
    if (!newNumber) {
      wx.showToast({ title: '请输入精灵编号', icon: 'none' })
      return
    }

    const data = {
      name: newName.trim(),
      number: parseInt(newNumber),
      sizeMin: parseFloat(newSizeMin) || 0,
      sizeMax: parseFloat(newSizeMax) || 0,
      weightMin: parseFloat(newWeightMin) || 0,
      weightMax: parseFloat(newWeightMax) || 0
    }

    this.setData({ loading: true })
    wx.cloud.callFunction({
      name: 'manageEggData',
      data: {
        action: 'add',
        data: data
      },
      success: (res) => {
        this.setData({ loading: false })
        if (res.result.success) {
          wx.showToast({ title: '添加成功', icon: 'success' })
          this.closeModal()
          this.loadEggData()
        } else {
          wx.showToast({ title: res.result.message || '添加失败', icon: 'none' })
        }
      },
      fail: (err) => {
        console.error('添加失败:', err)
        this.setData({ loading: false })
        wx.showToast({ title: '网络错误，请重试', icon: 'none' })
      }
    })
  },

  saveEdit() {
    const { editingItem, newNumber, newName, newSizeMin, newSizeMax, newWeightMin, newWeightMax } = this.data
    
    if (!newName.trim()) {
      wx.showToast({ title: '请输入精灵名称', icon: 'none' })
      return
    }

    const data = {
      name: newName.trim(),
      number: parseInt(newNumber),
      sizeMin: parseFloat(newSizeMin) || 0,
      sizeMax: parseFloat(newSizeMax) || 0,
      weightMin: parseFloat(newWeightMin) || 0,
      weightMax: parseFloat(newWeightMax) || 0
    }

    this.setData({ loading: true })
    wx.cloud.callFunction({
      name: 'manageEggData',
      data: {
        action: 'update',
        id: editingItem._id,
        data: data
      },
      success: (res) => {
        this.setData({ loading: false })
        if (res.result.success) {
          wx.showToast({ title: '更新成功', icon: 'success' })
          this.closeModal()
          this.loadEggData()
        } else {
          wx.showToast({ title: res.result.message || '更新失败', icon: 'none' })
        }
      },
      fail: (err) => {
        console.error('更新失败:', err)
        this.setData({ loading: false })
        wx.showToast({ title: '网络错误，请重试', icon: 'none' })
      }
    })
  },

  deleteEggData(e) {
    const item = e.currentTarget.dataset.item
    wx.showModal({
      title: '确认删除',
      content: `确定要删除「${item.name}」吗？`,
      success: (res) => {
        if (res.confirm) {
          this.setData({ loading: true })
          wx.cloud.callFunction({
            name: 'manageEggData',
            data: {
              action: 'delete',
              id: item._id
            },
            success: (res) => {
              this.setData({ loading: false })
              if (res.result.success) {
                wx.showToast({ title: '删除成功', icon: 'success' })
                this.loadEggData()
              } else {
                wx.showToast({ title: res.result.message || '删除失败', icon: 'none' })
              }
            },
            fail: (err) => {
              console.error('删除失败:', err)
              this.setData({ loading: false })
              wx.showToast({ title: '网络错误，请重试', icon: 'none' })
            }
          })
        }
      }
    })
  },

  initEggData() {
    wx.showModal({
      title: '初始化数据',
      content: '确定要初始化蛋数据吗？这将覆盖现有的数据。',
      success: (res) => {
        if (res.confirm) {
          this.setData({ loading: true })
          wx.cloud.callFunction({
            name: 'manageEggData',
            data: { action: 'init' },
            success: (res) => {
              this.setData({ loading: false })
              if (res.result.success) {
                wx.showToast({ title: '初始化成功', icon: 'success' })
                this.loadEggData()
              } else {
                wx.showToast({ title: res.result.message || '初始化失败', icon: 'none' })
              }
            },
            fail: (err) => {
              console.error('初始化失败:', err)
              this.setData({ loading: false })
              wx.showToast({ title: '网络错误，请重试', icon: 'none' })
            }
          })
        }
      }
    })
  },

  reload() {
    this.loadEggData()
  },

  noop() {}
})