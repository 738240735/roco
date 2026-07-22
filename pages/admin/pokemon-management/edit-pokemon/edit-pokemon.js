Page({
  data: {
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
    personalities: [],
    loading: false,
    pokemonId: ''
  },
  
  onLoad(options) {
    const id = options.id
    this.setData({ pokemonId: id })
    this.loadPokemonDetail(id)
  },
  
  // 加载精灵详情
  loadPokemonDetail(id) {
    this.setData({ loading: true })
    
    wx.cloud.callFunction({
      name: 'getPokemonDetail',
      data: { id: id }
    }).then(res => {
      if (res.result.success) {
        const pokemon = res.result.data
        // 分割性格推荐数据
        const personalityArray = (pokemon.personality || '').split('、')
        const personalities = personalityArray.map(text => {
          // 解析性格数据，格式为：性格(增加:减少)
          const match = text.match(/^(.*?)\((.*?):(.*?)\)$/)
          if (match) {
            return {
              text: match[1].trim(),
              increase: match[2].trim(),
              decrease: match[3].trim()
            }
          } else {
            return {
              text: text.trim(),
              increase: '',
              decrease: ''
            }
          }
        }).filter(item => item.text)
        
        // 分割个体值推荐数据
        const ivs = (pokemon.ivRecommendation || '').split('、')
        const iv1 = ivs[0] || ''
        const iv2 = ivs[1] || ''
        const iv3 = ivs[2] || ''
        
        this.setData({
          formData: {
            number: pokemon.number,
            name: pokemon.name,
            quality: pokemon.quality,
            type: pokemon.type || '',
            subType: pokemon.subType || '',
            characteristics: pokemon.characteristics || '',
            imageUrls: pokemon.imageUrls || (pokemon.imageUrl ? [pokemon.imageUrl] : []),
            shinyImageUrls: pokemon.shinyImageUrls || [],
            life: pokemon.life || '',
            attack: pokemon.attack || '',
            spattack: pokemon.spattack || '',
            defense: pokemon.defense || '',
            spdefense: pokemon.spdefense || '',
            speed: pokemon.speed || '',
            personality: pokemon.personality || '',
            ivRecommendation: pokemon.ivRecommendation || '',
            iv1: iv1,
            iv2: iv2,
            iv3: iv3,
            evolutionMethod: pokemon.evolutionMethod || ''
          },
          personalities: personalities.length > 0 ? personalities : [{ text: '', increase: '', decrease: '' }],
          loading: false
        })
      } else {
        wx.showToast({ title: res.result.message, icon: 'none' })
        this.setData({ loading: false })
      }
    }).catch(err => {
      wx.showToast({ title: '加载失败', icon: 'none' })
      this.setData({ loading: false })
    })
  },
  
  // 序号输入
  onNumberChange(e) {
    this.setData({
      'formData.number': e.detail.value
    })
  },
  
  // 名称输入
  onNameChange(e) {
    this.setData({
      'formData.name': e.detail.value
    })
  },
  
  // 资质输入
  onQualityChange(e) {
    this.setData({
      'formData.quality': e.detail.value
    })
  },
  
  // 主属性输入
  onTypeChange(e) {
    this.setData({
      'formData.type': e.detail.value
    })
  },
  
  // 副属性输入
  onSubTypeChange(e) {
    this.setData({
      'formData.subType': e.detail.value
    })
  },
  
  // 特性输入
  onCharacteristicsChange(e) {
    this.setData({
      'formData.characteristics': e.detail.value
    })
  },
  
  // 生命值输入
  onLifeChange(e) {
    this.setData({
      'formData.life': e.detail.value
    })
  },
  
  // 物攻输入
  onAttackChange(e) {
    this.setData({
      'formData.attack': e.detail.value
    })
  },
  
  // 魔攻输入
  onSpAttackChange(e) {
    this.setData({
      'formData.spattack': e.detail.value
    })
  },
  
  // 物防输入
  onDefenseChange(e) {
    this.setData({
      'formData.defense': e.detail.value
    })
  },
  
  // 魔防输入
  onSpDefenseChange(e) {
    this.setData({
      'formData.spdefense': e.detail.value
    })
  },
  
  // 速度输入
  onSpeedChange(e) {
    this.setData({
      'formData.speed': e.detail.value
    })
  },
  
  // 性格推荐输入
  onPersonalityChange(e) {
    const index = e.currentTarget.dataset.index
    const value = e.detail.value
    const personalities = [...this.data.personalities]
    personalities[index].text = value
    this.setData({ personalities })
  },
  
  // 性格推荐增加字段输入
  onPersonalityIncreaseChange(e) {
    const index = e.currentTarget.dataset.index
    const value = e.detail.value
    const personalities = [...this.data.personalities]
    personalities[index].increase = value
    this.setData({ personalities })
  },
  
  // 性格推荐减少字段输入
  onPersonalityDecreaseChange(e) {
    const index = e.currentTarget.dataset.index
    const value = e.detail.value
    const personalities = [...this.data.personalities]
    personalities[index].decrease = value
    this.setData({ personalities })
  },
  
  // 个体值推荐输入1
  onIv1Change(e) {
    this.setData({
      'formData.iv1': e.detail.value
    })
  },
  
  // 个体值推荐输入2
  onIv2Change(e) {
    this.setData({
      'formData.iv2': e.detail.value
    })
  },
  
  // 个体值推荐输入3
  onIv3Change(e) {
    this.setData({
      'formData.iv3': e.detail.value
    })
  },
  
  // 上升箭头点击
  onArrowUpClick(e) {
    const index = e.currentTarget.dataset.index
    if (index > 0) {
      const personalities = [...this.data.personalities]
      // 交换位置
      const temp = personalities[index]
      personalities[index] = personalities[index - 1]
      personalities[index - 1] = temp
      this.setData({ personalities })
    }
  },
  
  // 下降箭头点击
  onArrowDownClick(e) {
    const index = e.currentTarget.dataset.index
    if (index < this.data.personalities.length - 1) {
      const personalities = [...this.data.personalities]
      // 交换位置
      const temp = personalities[index]
      personalities[index] = personalities[index + 1]
      personalities[index + 1] = temp
      this.setData({ personalities })
    }
  },
  
  // 添加性格
  addPersonality() {
    const personalities = [...this.data.personalities]
    personalities.push({ text: '', increase: '', decrease: '' })
    this.setData({ personalities })
  },
  
  // 删除性格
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
  
  // 进化方式输入
  onEvolutionMethodChange(e) {
    this.setData({
      'formData.evolutionMethod': e.detail.value
    })
  },
  
  // 上传图片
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
        
        wx.showToast({ title: '正在上传...', icon: 'loading' })
        
        tempFilePaths.forEach((tempFilePath, index) => {
          const cloudPath = 'pokemon/' + Date.now() + '-' + index + '.png'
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
            
            wx.showToast({ title: '上传成功' })
          })
          .catch((err) => {
            wx.hideLoading()
            wx.showToast({ title: '上传失败', icon: 'none' })
            console.error('上传图片失败', err)
          })
      }
    })
  },
  
  // 删除图片
  deleteImage(e) {
    const index = e.currentTarget.dataset.index
    const imageUrls = [...this.data.formData.imageUrls]
    imageUrls.splice(index, 1)
    this.setData({
      'formData.imageUrls': imageUrls
    })
  },
  
  // 上传异色形态图片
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
  
  // 删除异色形态图片
  deleteShinyImage(e) {
    const index = e.currentTarget.dataset.index
    const shinyImageUrls = [...this.data.formData.shinyImageUrls]
    shinyImageUrls.splice(index, 1)
    this.setData({
      'formData.shinyImageUrls': shinyImageUrls
    })
  },
  
  // 取消
  cancel() {
    wx.navigateBack()
  },
  
  // 提交
  submit() {
    const { number, name, quality, imageUrls, iv1, iv2, iv3 } = this.data.formData
    
    // 验证必填字段
    if (!number || !name || !quality) {
      wx.showToast({ title: '精灵序号、名称和资质为必填项', icon: 'none' })
      return
    }
    
    // 合并性格推荐数据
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
    
    // 合并个体值推荐数据
    const ivs = [iv1, iv2, iv3].filter(item => item.trim())
    const ivRecommendation = ivs.join('、')
    
    this.setData({ loading: true })
    
    wx.cloud.callFunction({
      name: 'updatePokemon',
      data: {
        id: this.data.pokemonId,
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
        wx.showToast({ title: '更新成功' })
        wx.navigateBack()
      } else {
        wx.showToast({ title: res.result.message, icon: 'none' })
        this.setData({ loading: false })
      }
    }).catch(err => {
      wx.showToast({ title: '更新失败', icon: 'none' })
      this.setData({ loading: false })
    })
  }
})