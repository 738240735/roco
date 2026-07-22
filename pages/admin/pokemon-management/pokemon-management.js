Page({
  data: {
    pokemons: [],
    loading: false,
    page: 1,
    pageSize: 50,
    total: 0,
    totalPages: 0,
    searchKeyword: '',
    selectAll: false,
    selectedCount: 0,
    
    showModal: false,
    currentModal: 'add',
    pokemonData: '',
    
    formData: {
      number: '',
      name: '',
      quality: '',
      type: '',
      subType: '',
      characteristics: '',
      imageUrls: [],
      shinyImageUrls: [],
      life: '',
      attack: '',
      spattack: '',
      defense: '',
      spdefense: '',
      speed: '',
      personality: '',
      ivRecommendation: '',
      iv1: '',
      iv2: '',
      iv3: '',
      evolutionMethod: ''
    },
    personalities: [{ text: '', increase: '', decrease: '' }]
  },
  
  onLoad() {
    this.loadPokemons()
  },
  
  loadPokemons() {
    console.log('开始加载精灵列表', this.data.searchKeyword)
    this.setData({ loading: true })
    
    wx.cloud.callFunction({
      name: 'getPokemons',
      data: {
        page: this.data.page,
        pageSize: this.data.pageSize,
        keyword: this.data.searchKeyword,
        skipUnique: true
      },
      timeout: 10000
    }).then(res => {
      console.log('加载精灵列表结果', res)
      if (res.result.success) {
        const pokemons = res.result.data.list.map(item => ({
          ...item,
          selected: false
        }))
        this.setData({
          pokemons: pokemons,
          total: res.result.data.total,
          totalPages: Math.ceil(res.result.data.total / this.data.pageSize),
          loading: false,
          selectAll: false,
          selectedCount: 0
        })
      } else {
        wx.showToast({ title: res.result.message, icon: 'none' })
        this.setData({ loading: false })
      }
    }).catch(err => {
      console.error('加载精灵列表失败', err)
      wx.showToast({ title: '加载失败', icon: 'none' })
      this.setData({ loading: false })
    })
  },
  
  search() {
    console.log('搜索按钮被点击', this.data.searchKeyword)
    this.setData({ page: 1 })
    wx.showToast({ title: '正在搜索...', icon: 'loading', duration: 1000 })
    this.loadPokemons()
  },
  
  prevPage() {
    if (this.data.page > 1) {
      this.setData({ page: this.data.page - 1 })
      this.loadPokemons()
    }
  },
  
  nextPage() {
    if (this.data.page < this.data.totalPages) {
      this.setData({ page: this.data.page + 1 })
      this.loadPokemons()
    }
  },
  
  showModal() {
    this.setData({ 
      showModal: true, 
      currentModal: 'add',
      formData: {
        number: '',
        name: '',
        quality: '',
        type: '',
        subType: '',
        characteristics: '',
        imageUrls: [],
        life: '',
        attack: '',
        spattack: '',
        defense: '',
        spdefense: '',
        speed: '',
        personality: '',
        ivRecommendation: '',
        iv1: '',
        iv2: '',
        iv3: '',
        evolutionMethod: ''
      },
      personalities: [{ text: '', increase: '', decrease: '' }]
    })
  },
  
  showImportModal() {
    this.setData({ 
      showModal: true, 
      currentModal: 'import',
      pokemonData: ''
    })
  },
  
  closeModal() {
    this.setData({ showModal: false })
  },
  
  onModalContentTap() {
  },
  
  switchModal(e) {
    const type = e.currentTarget.dataset.type
    if (type === 'add') {
      this.setData({ 
        currentModal: 'add',
        formData: {
          number: '',
          name: '',
          quality: '',
          type: '',
          subType: '',
          characteristics: '',
          imageUrls: [],
          life: '',
          attack: '',
          spattack: '',
          defense: '',
          spdefense: '',
          speed: '',
          personality: '',
          ivRecommendation: '',
          iv1: '',
          iv2: '',
          iv3: '',
          evolutionMethod: ''
        },
        personalities: [{ text: '', increase: '', decrease: '' }]
      })
    } else {
      this.setData({ 
        currentModal: 'import',
        pokemonData: ''
      })
    }
  },
  
  onNumberChange(e) {
    this.setData({
      'formData.number': e.detail.value
    })
  },
  
  onNameChange(e) {
    this.setData({
      'formData.name': e.detail.value
    })
  },
  
  onQualityChange(e) {
    this.setData({
      'formData.quality': e.detail.value
    })
  },
  
  onTypeChange(e) {
    this.setData({
      'formData.type': e.detail.value
    })
  },
  
  onSubTypeChange(e) {
    this.setData({
      'formData.subType': e.detail.value
    })
  },
  
  onCharacteristicsChange(e) {
    this.setData({
      'formData.characteristics': e.detail.value
    })
  },
  
  onLifeChange(e) {
    this.setData({
      'formData.life': e.detail.value
    })
  },
  
  onAttackChange(e) {
    this.setData({
      'formData.attack': e.detail.value
    })
  },
  
  onSpAttackChange(e) {
    this.setData({
      'formData.spattack': e.detail.value
    })
  },
  
  onDefenseChange(e) {
    this.setData({
      'formData.defense': e.detail.value
    })
  },
  
  onSpDefenseChange(e) {
    this.setData({
      'formData.spdefense': e.detail.value
    })
  },
  
  onSpeedChange(e) {
    this.setData({
      'formData.speed': e.detail.value
    })
  },
  
  onPersonalityChange(e) {
    const index = e.currentTarget.dataset.index
    const value = e.detail.value
    const personalities = [...this.data.personalities]
    personalities[index].text = value
    this.setData({ personalities })
  },
  
  onPersonalityIncreaseChange(e) {
    const index = e.currentTarget.dataset.index
    const value = e.detail.value
    const personalities = [...this.data.personalities]
    personalities[index].increase = value
    this.setData({ personalities })
  },
  
  onPersonalityDecreaseChange(e) {
    const index = e.currentTarget.dataset.index
    const value = e.detail.value
    const personalities = [...this.data.personalities]
    personalities[index].decrease = value
    this.setData({ personalities })
  },
  
  onIv1Change(e) {
    this.setData({
      'formData.iv1': e.detail.value
    })
  },
  
  onIv2Change(e) {
    this.setData({
      'formData.iv2': e.detail.value
    })
  },
  
  onIv3Change(e) {
    this.setData({
      'formData.iv3': e.detail.value
    })
  },
  
  onArrowUpClick(e) {
    const index = e.currentTarget.dataset.index
    if (index > 0) {
      const personalities = [...this.data.personalities]
      const temp = personalities[index]
      personalities[index] = personalities[index - 1]
      personalities[index - 1] = temp
      this.setData({ personalities })
    }
  },
  
  onArrowDownClick(e) {
    const index = e.currentTarget.dataset.index
    if (index < this.data.personalities.length - 1) {
      const personalities = [...this.data.personalities]
      const temp = personalities[index]
      personalities[index] = personalities[index + 1]
      personalities[index + 1] = temp
      this.setData({ personalities })
    }
  },
  
  addPersonality() {
    const personalities = [...this.data.personalities]
    personalities.push({ text: '', increase: '', decrease: '' })
    this.setData({ personalities })
  },
  
  removePersonality(e) {
    const index = e.currentTarget.dataset.index
    if (this.data.personalities.length > 1) {
      const personalities = [...this.data.personalities]
      personalities.splice(index, 1)
      this.setData({ personalities })
    } else {
      wx.showToast({ title: '至少需要保留一个性格', icon: 'none' })
    }
  },
  
  onEvolutionMethodChange(e) {
    this.setData({
      'formData.evolutionMethod': e.detail.value
    })
  },
  
  uploadImage() {
    const currentCount = this.data.formData.imageUrls.length
    const remainingSlots = 9 - currentCount
    
    wx.chooseImage({
      count: remainingSlots,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePaths = res.tempFilePaths
        const uploadPromises = []
        
        wx.showLoading({ title: '上传中...' })
        
        tempFilePaths.forEach((tempFilePath, index) => {
          const cloudPath = `pokemon/${Date.now()}-${index}-${Math.floor(Math.random() * 10000)}.png`
          uploadPromises.push(
            new Promise((resolve, reject) => {
              wx.cloud.uploadFile({
                cloudPath: cloudPath,
                filePath: tempFilePath,
                success: (res) => {
                  resolve(res.fileID)
                },
                fail: (err) => {
                  reject(err)
                }
              })
            })
          )
        })
        
        Promise.all(uploadPromises)
          .then((fileIDs) => {
            wx.hideLoading()
            
            const updatedImageUrls = [...this.data.formData.imageUrls, ...fileIDs]
            this.setData({
              'formData.imageUrls': updatedImageUrls
            })
            
            wx.showToast({ title: '上传成功', icon: 'success' })
          })
          .catch((err) => {
            wx.hideLoading()
            wx.showToast({ title: '上传失败', icon: 'none' })
            console.error('上传图片失败', err)
          })
      }
    })
  },
  
  deleteImage(e) {
    const index = e.currentTarget.dataset.index
    const imageUrls = [...this.data.formData.imageUrls]
    imageUrls.splice(index, 1)
    this.setData({
      'formData.imageUrls': imageUrls
    })
  },
  
  uploadShinyImage() {
    const currentCount = this.data.formData.shinyImageUrls.length
    const remainingSlots = 9 - currentCount
    
    wx.chooseImage({
      count: remainingSlots,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePaths = res.tempFilePaths
        const uploadPromises = []
        
        wx.showToast({ title: '正在上传...', icon: 'loading' })
        
        tempFilePaths.forEach((tempFilePath, index) => {
          const cloudPath = 'pokemon/shiny/' + Date.now() + '-' + index + '.png'
          uploadPromises.push(
            new Promise((resolve, reject) => {
              wx.cloud.uploadFile({
                cloudPath: cloudPath,
                filePath: tempFilePath,
                success: (res) => {
                  resolve(res.fileID)
                },
                fail: (err) => {
                  reject(err)
                }
              })
            })
          )
        })
        
        Promise.all(uploadPromises)
          .then((fileIDs) => {
            wx.hideLoading()
            
            const updatedShinyImageUrls = [...this.data.formData.shinyImageUrls, ...fileIDs]
            this.setData({
              'formData.shinyImageUrls': updatedShinyImageUrls
            })
            
            wx.showToast({ title: '上传成功' })
          })
          .catch((err) => {
            wx.hideLoading()
            wx.showToast({ title: '上传失败', icon: 'none' })
            console.error('上传异色图片失败', err)
          })
      }
    })
  },
  
  deleteShinyImage(e) {
    const index = e.currentTarget.dataset.index
    const shinyImageUrls = [...this.data.formData.shinyImageUrls]
    shinyImageUrls.splice(index, 1)
    this.setData({
      'formData.shinyImageUrls': shinyImageUrls
    })
  },
  
  onDataChange(e) {
    this.setData({
      pokemonData: e.detail.value
    })
  },
  
  submitAdd() {
    const { number, name, quality, imageUrls, iv1, iv2, iv3 } = this.data.formData
    
    if (!number || !name || !quality) {
      wx.showToast({ title: '精灵序号、名称和资质为必填项', icon: 'none' })
      return
    }
    
    const personalities = this.data.personalities.map(item => {
      const text = item.text.trim()
      const increase = item.increase.trim()
      const decrease = item.decrease.trim()
      if (text) {
        if (increase && decrease) {
          return `${text}(${increase}:${decrease})`
        } else {
          return text
        }
      }
      return ''
    }).filter(item => item)
    const personality = personalities.join('、')
    
    const ivs = [iv1, iv2, iv3].filter(item => item.trim())
    const ivRecommendation = ivs.join('、')
    
    this.setData({ loading: true })
    
    wx.cloud.callFunction({
      name: 'addPokemon',
      data: {
        number: number,
        name: name,
        quality: quality,
        type: this.data.formData.type,
        subType: this.data.formData.subType,
        characteristics: this.data.formData.characteristics,
        imageUrls: imageUrls,
        shinyImageUrls: this.data.formData.shinyImageUrls,
        totalStats: quality,
        life: this.data.formData.life,
        attack: this.data.formData.attack,
        spattack: this.data.formData.spattack,
        defense: this.data.formData.defense,
        spdefense: this.data.formData.spdefense,
        speed: this.data.formData.speed,
        personality: personality,
        ivRecommendation: ivRecommendation,
        evolutionMethod: this.data.formData.evolutionMethod
      }
    }).then(res => {
      if (res.result.success) {
        wx.showToast({ title: '添加成功' })
        this.setData({ loading: false, showModal: false })
        this.loadPokemons()
      } else {
        wx.showToast({ title: res.result.message, icon: 'none' })
        this.setData({ loading: false })
      }
    }).catch(err => {
      wx.showToast({ title: '添加失败', icon: 'none' })
      this.setData({ loading: false })
    })
  },
  
  submitImport() {
    const { pokemonData } = this.data
    
    if (!pokemonData) {
      wx.showToast({
        title: '请输入精灵数据',
        icon: 'none'
      })
      return
    }
    
    const lines = pokemonData.trim().split('\n')
    const pokemons = []
    const uniqueSet = new Set()
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim()
      if (line) {
        const parts = line.split('|').map(part => part.trim())
        console.log(`第${i+1}行解析结果:`, parts)
        
        if (parts.length >= 4) {
          let number = parts[0]
          let name = parts[1]
          let quality = parts[2]
          let type = parts[3] || ''
          let subType = parts[4] || ''
          let characteristics = parts[5] || ''
          let life = parts[6] || '0'
          let attack = parts[7] || '0'
          let spattack = parts[8] || '0'
          let defense = parts[9] || '0'
          let spdefense = parts[10] || '0'
          let speed = parts[11] || '0'
          
          if (quality === '/' || quality === '') {
            quality = '0'
          }
          
          life = life === '' ? '0' : life
          attack = attack === '' ? '0' : attack
          spattack = spattack === '' ? '0' : spattack
          defense = defense === '' ? '0' : defense
          spdefense = spdefense === '' ? '0' : spdefense
          speed = speed === '' ? '0' : speed
          
          const key = `${number}_${name}`
          if (number && name && type && !uniqueSet.has(key)) {
            uniqueSet.add(key)
            pokemons.push({
              number,
              name,
              quality,
              type,
              subType,
              characteristics,
              life,
              attack,
              spattack,
              defense,
              spdefense,
              speed
            })
          } else {
            console.log(`跳过第${i+1}行: number=${number}, name=${name}, type=${type}, key=${key}, hasKey=${uniqueSet.has(key)}`)
          }
        } else {
          console.log(`第${i+1}行字段不足，跳过:`, parts)
        }
      }
    }
    
    console.log('解析完成，精灵数量:', pokemons.length)
    
    if (pokemons.length === 0) {
      wx.showToast({
        title: '未解析到精灵数据',
        icon: 'none'
      })
      return
    }
    
    this.setData({ loading: true })
    
    wx.cloud.callFunction({
      name: 'importPokemons',
      data: {
        pokemons
      },
      success: res => {
        this.setData({ loading: false })
        console.log('云函数返回:', res)
        
        if (res.result.success) {
          wx.showModal({
            title: '导入成功',
            content: res.result.message,
            success: () => {
              this.setData({ showModal: false })
              this.loadPokemons()
            }
          })
        } else {
          console.error('导入失败:', res.result.message)
          wx.showModal({
            title: '导入失败',
            content: res.result.message || '未知错误',
            showCancel: false
          })
        }
      },
      fail: error => {
        this.setData({ loading: false })
        console.error('云函数调用失败:', error)
        wx.showModal({
          title: '调用失败',
          content: '云函数调用失败，请检查云环境配置和网络连接\n' + (error.message || ''),
          showCancel: false
        })
      }
    })
  },
  
  navigateToEdit(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: './edit-pokemon/edit-pokemon?id=' + id })
  },
  
  deletePokemon(e) {
    const id = e.currentTarget.dataset.id
    const index = e.currentTarget.dataset.index
    const pokemon = this.data.pokemons[index]
    
    wx.showModal({
      title: '确认删除',
      content: `确定要删除精灵 #${pokemon.number} ${pokemon.name} 吗？\n\n此操作不可撤销，请谨慎操作。`,
      confirmColor: '#ef4444',
      confirmText: '删除',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '删除中...' })
          
          wx.cloud.callFunction({
            name: 'deletePokemon',
            data: { id: id },
            timeout: 10000
          }).then(res => {
            wx.hideLoading()
            if (res.result.success) {
              wx.showToast({ 
                title: '删除成功', 
                icon: 'success',
                duration: 1500 
              })
              const pokemons = this.data.pokemons.filter(item => item._id !== id)
              this.setData({
                pokemons: pokemons,
                total: Math.max(0, this.data.total - 1)
              })
            } else {
              wx.showModal({
                title: '删除失败',
                content: res.result.message || '未知错误',
                showCancel: false
              })
            }
          }).catch(err => {
            wx.hideLoading()
            console.error('删除精灵失败', err)
            wx.showModal({
              title: '删除失败',
              content: '网络错误或服务器异常',
              showCancel: false
            })
          })
        }
      }
    })
  },
  
  onSearch(e) {
    this.setData({ searchKeyword: e.detail.value })
  },
  
  toggleSelect(e) {
    const index = e.currentTarget.dataset.index
    const checked = e.detail.value
    const pokemons = [...this.data.pokemons]
    pokemons[index].selected = checked
    
    const selectedCount = pokemons.filter(item => item.selected).length
    const selectAll = selectedCount === pokemons.length
    
    this.setData({
      pokemons: pokemons,
      selectedCount: selectedCount,
      selectAll: selectAll
    })
  },
  
  toggleSelectAll() {
    const selectAll = !this.data.selectAll
    const pokemons = this.data.pokemons.map(item => ({
      ...item,
      selected: selectAll
    }))
    
    this.setData({
      pokemons: pokemons,
      selectAll: selectAll,
      selectedCount: selectAll ? pokemons.length : 0
    })
  },
  
  batchDelete() {
    const selectedPokemons = this.data.pokemons.filter(item => item.selected)
    const selectedIds = selectedPokemons.map(item => item._id)
    
    if (selectedIds.length === 0) {
      wx.showToast({ title: '请选择要删除的精灵', icon: 'none' })
      return
    }
    
    const names = selectedPokemons.slice(0, 5).map(p => `${p.number} ${p.name}`).join('、')
    const extraCount = selectedPokemons.length > 5 ? `等共 ${selectedPokemons.length} 个` : ''
    
    wx.showModal({
      title: '批量删除确认',
      content: `即将删除以下精灵：\n${names}${extraCount}\n\n此操作不可撤销，请谨慎操作。`,
      confirmColor: '#ef4444',
      confirmText: '确认删除',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '批量删除中...' })
          
          wx.cloud.callFunction({
            name: 'batchDeletePokemons',
            data: { ids: selectedIds },
            timeout: 30000
          }).then(res => {
            wx.hideLoading()
            if (res.result.success) {
              const remainingPokemons = this.data.pokemons.filter(item => !selectedIds.includes(item._id))
              this.setData({
                pokemons: remainingPokemons,
                selectAll: false,
                selectedCount: 0,
                total: Math.max(0, this.data.total - res.result.data.success)
              })
              
              wx.showModal({
                title: '批量删除完成',
                content: res.result.message,
                showCancel: false,
                success: () => {
                  this.loadPokemons()
                }
              })
            } else {
              wx.showModal({
                title: '批量删除失败',
                content: res.result.message || '未知错误',
                showCancel: false
              })
            }
          }).catch(err => {
            wx.hideLoading()
            console.error('批量删除精灵失败', err)
            wx.showModal({
              title: '批量删除失败',
              content: '网络错误或服务器异常',
              showCancel: false
            })
          })
        }
      }
    })
  },
  
  resetSelection() {
    const pokemons = this.data.pokemons.map(item => ({
      ...item,
      selected: false
    }))
    this.setData({
      pokemons: pokemons,
      selectAll: false,
      selectedCount: 0
    })
  }
})