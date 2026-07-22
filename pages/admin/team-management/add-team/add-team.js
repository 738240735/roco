Page({
  data: {
    name: '',
    description: '',
    pokemons: [{ name: '' }],
    tips: '',
    loading: false
  },
  
  onNameChange(e) {
    this.setData({ name: e.detail.value })
  },
  
  onDescriptionChange(e) {
    this.setData({ description: e.detail.value })
  },
  
  onPokemonNameChange(e) {
    const { index } = e.currentTarget.dataset
    const value = e.detail.value
    const pokemons = [...this.data.pokemons]
    pokemons[index].name = value
    
    // 自动获取精灵信息（图片、属性、子属性、血脉）
    if (value) {
      this.getPokemonInfo(value, index)
    }
    
    this.setData({ pokemons })
  },
  
  // 属性输入
  onPokemonTypeChange(e) {
    const { index } = e.currentTarget.dataset
    const value = e.detail.value
    const pokemons = [...this.data.pokemons]
    pokemons[index].type = value
    this.setData({ pokemons })
  },
  
  // 子属性输入
  onPokemonSubtypeChange(e) {
    const { index } = e.currentTarget.dataset
    const value = e.detail.value
    const pokemons = [...this.data.pokemons]
    pokemons[index].subtype = value
    this.setData({ pokemons })
  },
  
  // 血脉输入
  onPokemonBloodlineChange(e) {
    const { index } = e.currentTarget.dataset
    const value = e.detail.value
    const pokemons = [...this.data.pokemons]
    pokemons[index].bloodline = value
    this.setData({ pokemons })
  },
  

  
  // 上传精灵图片
  uploadPokemonImage(e) {
    const { index } = e.currentTarget.dataset
    
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePaths = res.tempFilePaths
        
        wx.showLoading({ title: '上传中...' })
        
        wx.cloud.uploadFile({
          cloudPath: `team-pokemon/${Date.now()}-${Math.floor(Math.random() * 10000)}.png`,
          filePath: tempFilePaths[0],
          success: (res) => {
            wx.hideLoading()
            
            const fileID = res.fileID
            const pokemons = [...this.data.pokemons]
            pokemons[index].imageUrl = fileID
            this.setData({ pokemons })
            
            wx.showToast({ title: '上传成功', icon: 'success' })
          },
          fail: (err) => {
            wx.hideLoading()
            wx.showToast({ title: '上传失败', icon: 'none' })
            console.error('上传图片失败', err)
          }
        })
      }
    })
  },
  
  // 获取精灵信息（图片、属性、子属性）
  getPokemonInfo(pokemonName, index) {
    console.log('开始获取精灵信息，名称:', pokemonName)
    wx.cloud.callFunction({
      name: 'getPokemons',
      data: {
        keyword: pokemonName,
        page: 1,
        pageSize: 10
      },
      success: (res) => {
        console.log('获取精灵信息成功:', res)
        if (res.result.success && res.result.data.list.length > 0) {
          // 尝试找到名称完全匹配的精灵
          let targetPokemon = res.result.data.list.find(p => p.name === pokemonName)
          // 如果没有找到完全匹配的，使用第一个结果
          if (!targetPokemon) {
            targetPokemon = res.result.data.list[0]
          }
          console.log('找到精灵:', targetPokemon)
          const pokemons = [...this.data.pokemons]
          // 更新图片
          if (targetPokemon.imageUrl) {
            pokemons[index].imageUrl = targetPokemon.imageUrl
          }
          // 更新属性
          if (targetPokemon.property) {
            pokemons[index].type = targetPokemon.property
          }
          // 更新子属性
          if (targetPokemon.subproperty) {
            pokemons[index].subtype = targetPokemon.subproperty
          }
          // 更新血脉
          if (targetPokemon.bloodline) {
            pokemons[index].bloodline = targetPokemon.bloodline
          }
          this.setData({ pokemons })
        } else {
          console.log('没有找到精灵')
        }
      },
      fail: (err) => {
        console.error('获取精灵信息失败', err)
      }
    })
  },
  
  // 技能推荐输入
  onPokemonSkillChange(e) {
    const { index } = e.currentTarget.dataset
    const value = e.detail.value
    const pokemons = [...this.data.pokemons]
    pokemons[index].skill = value
    this.setData({ pokemons })
  },
  
  // 性格推荐输入
  onPokemonNatureChange(e) {
    const { index } = e.currentTarget.dataset
    const value = e.detail.value
    const pokemons = [...this.data.pokemons]
    pokemons[index].nature = value
    this.setData({ pokemons })
  },
  
  // 个体值推荐输入
  onPokemonIVChange(e) {
    const { index } = e.currentTarget.dataset
    const value = e.detail.value
    const pokemons = [...this.data.pokemons]
    pokemons[index].iv = value
    this.setData({ pokemons })
  },
  
  addPokemon() {
    const pokemons = [...this.data.pokemons, { name: '', type: '', subtype: '', nature: '', bloodline: '', skill: '', iv: '' }]
    this.setData({ pokemons })
  },
  
  removePokemon(e) {
    const { index } = e.currentTarget.dataset
    const pokemons = this.data.pokemons.filter((_, i) => i !== index)
    this.setData({ pokemons })
  },
  
  onTipsChange(e) {
    this.setData({ tips: e.detail.value })
  },
  
  submit() {
    const { name, description, pokemons, tips } = this.data
    
    if (!name || !description) {
      wx.showToast({
        title: '请填写阵容名称和描述',
        icon: 'none'
      })
      return
    }
    
    const validPokemons = pokemons.filter(p => p.name)
    if (validPokemons.length === 0) {
      wx.showToast({
        title: '请至少添加一个精灵',
        icon: 'none'
      })
      return
    }
    
    console.log('提交的阵容数据:', {
      name,
      description,
      pokemons: validPokemons,
      tips
    })
    
    this.setData({ loading: true })
    
    wx.cloud.callFunction({
      name: 'addTeam',
      data: {
        name,
        description,
        pokemons: validPokemons,
        tips
      },
      success: res => {
        console.log('云函数返回结果:', res)
        console.log('云函数返回结果详细信息:', JSON.stringify(res.result, null, 2))
        this.setData({ loading: false })
        
        if (res.result.success) {
          wx.showModal({
            title: '添加成功',
            content: '阵容添加成功',
            success: () => {
              wx.navigateBack()
            }
          })
        } else {
          wx.showToast({
            title: res.result.message || '添加失败',
            icon: 'none'
          })
        }
      },
      fail: error => {
        console.error('云函数调用失败:', error)
        this.setData({ loading: false })
        wx.showToast({
          title: '添加失败: ' + error.message,
          icon: 'none'
        })
      }
    })
  },
  
  cancel() {
    wx.navigateBack()
  }
})