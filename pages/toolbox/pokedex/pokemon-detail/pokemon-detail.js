Page({
  data: {
    pokemon: {
      id: '',
      name: '未知精灵',
      type: '普通',
      typeIcons: [],
      image: '',
      imageUrls: [],
      shinyImageUrls: [],
      totalStats: 0,
      life: 0,
      attack: 0,
      spattack: 0,
      defense: 0,
      spdefense: 0,
      speed: 0,
      traitName: '无特性',
      traitDescription: '暂无描述',
      traitIcon: ''
    },
    isShinyMode: false,
    loading: false,
    properties: []
  },
  
  onLoad(options) {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
    const { name, id } = options
    
    this.loadPropertyIcons(() => {
      if (name) {
        this.loadPokemonDetail(name, id)
      } else if (id) {
        this.loadPokemonDetailById(id)
      }
    })
  },

  onShareAppMessage() {
    const { pokemon } = this.data
    const name = encodeURIComponent(pokemon.name)
    const id = pokemon.id
    return { 
      title: `${pokemon.name} - 洛克精灵通`, 
      path: `/pages/toolbox/pokedex/pokemon-detail/pokemon-detail?name=${name}&id=${id}`,
      imageUrl: pokemon.image
    }
  },

  onShareTimeline() {
    const { pokemon } = this.data
    const name = encodeURIComponent(pokemon.name)
    const id = pokemon.id
    return { 
      title: `${pokemon.name} - 洛克精灵通`, 
      query: `name=${name}&id=${id}`,
      imageUrl: pokemon.image
    }
  },
  
  navigateToPokemonShow(e) {
    const { id, name } = e.currentTarget.dataset
    wx.navigateTo({
      url: '/pages/toolbox/pokedex/pokemon-show/pokemon-show?pokemonId=' + id + '&pokemonName=' + name
    })
  },
  
  loadPropertyIcons(callback) {
    wx.cloud.callFunction({
      name: 'getPropertyIcons',
      success: (res) => {
        if (res.result.success) {
          this.setData({ properties: res.result.data })
        }
        if (callback) callback()
      },
      fail: (err) => {
        console.error('加载属性图标失败', err)
        if (callback) callback()
      }
    })
  },
  
  async loadPokemonDetail(name, number) {
    this.setData({ loading: true })
    const decodedName = decodeURIComponent(name)
    
    try {
      const db = wx.cloud.database()
      let query = db.collection('pokemons').where({ name: decodedName })
      
      if (number) {
        query = query.where({ number })
      }
      
      const res = await query.get()
      
      if (res.data.length > 0) {
        await this.processPokemonData(res.data[0])
      } else {
        await this.loadPokemonDetailById(number, decodedName)
      }
    } catch (error) {
      console.error('查询失败:', error)
      this.setData({ loading: false })
    }
  },
  
  async loadPokemonDetailById(id, name) {
    this.setData({ loading: true })
    
    try {
      const db = wx.cloud.database()
      const res = await db.collection('pokemons').where({ number: id }).get()
      
      if (res.data.length > 0) {
        let pokemonData = res.data[0]
        
        if (name && res.data.length > 1) {
          const matched = res.data.find(p => p.name === name)
          if (matched) {
            pokemonData = matched
          }
        }
        
        await this.processPokemonData(pokemonData)
      } else {
        this.setData({ loading: false })
      }
    } catch (error) {
      console.error('查询失败:', error)
      this.setData({ loading: false })
    }
  },
  
  async processPokemonData(pokemonData) {
    let traitDescription = ''
    const descFields = [
      pokemonData.characteristicDesc,
      pokemonData.characteristicsDesc,
      pokemonData.traitDesc,
      pokemonData.traitDescription
    ]
    
    for (const field of descFields) {
      if (field && String(field).trim()) {
        let cleanedDesc = String(field).trim()
        cleanedDesc = cleanedDesc.replace(/\n*暂无描述\n*/g, '').trim()
        if (cleanedDesc) {
          traitDescription = cleanedDesc
          break
        }
      }
    }
    
    let typeIcons = []
    if (pokemonData.type) {
      const types = pokemonData.type.split('/').map(t => t.trim())
      types.forEach(t => {
        const property = this.data.properties.find(p => p.name === t)
        if (property && property.icon) {
          typeIcons.push(property.icon)
        }
      })
    }
    
    if (pokemonData.subType) {
      const property = this.data.properties.find(p => p.name === pokemonData.subType)
      if (property && property.icon) {
        typeIcons.push(property.icon)
      }
    }
    
    const personality = pokemonData.personality ? String(pokemonData.personality).trim() : ''
    const ivRecommendation = pokemonData.ivRecommendation ? String(pokemonData.ivRecommendation).trim() : ''
    
    const personalityList = personality ? personality.split('、') : []
    const formattedPersonalityList = personalityList.map(item => {
      if (item.includes('(')) {
        const parts = item.split('(')
        const name = parts[0]
        const stats = parts[1].replace(')', '')
        if (stats.includes(':')) {
          const [increase, decrease] = stats.split(':')
          return { type: 'personality', name, increase, decrease }
        }
      }
      return { type: 'text', value: item }
    })
    
    const imageUrls = pokemonData.imageUrls || (pokemonData.imageUrl ? [pokemonData.imageUrl] : [])
    const shinyImageUrls = pokemonData.shinyImageUrls || []
    
    await this.batchConvertCloudUrls(imageUrls, shinyImageUrls)
    
    this.setPokemonData(pokemonData, typeIcons, traitDescription, personality, formattedPersonalityList, ivRecommendation, imageUrls, shinyImageUrls)
  },
  
  async batchConvertCloudUrls(imageUrls, shinyImageUrls) {
    const allUrls = [...imageUrls, ...shinyImageUrls].filter(url => url && url.startsWith('cloud://'))
    
    if (allUrls.length === 0) return
    
    try {
      const res = await wx.cloud.getTempFileURL({ fileList: allUrls })
      
      if (res.fileList) {
        const tempUrlMap = {}
        res.fileList.forEach(item => {
          if (item.tempFileURL) {
            tempUrlMap[item.fileID] = item.tempFileURL
          }
        })
        
        for (let i = 0; i < imageUrls.length; i++) {
          if (imageUrls[i] && imageUrls[i].startsWith('cloud://') && tempUrlMap[imageUrls[i]]) {
            imageUrls[i] = tempUrlMap[imageUrls[i]]
          }
        }
        
        for (let i = 0; i < shinyImageUrls.length; i++) {
          if (shinyImageUrls[i] && shinyImageUrls[i].startsWith('cloud://') && tempUrlMap[shinyImageUrls[i]]) {
            shinyImageUrls[i] = tempUrlMap[shinyImageUrls[i]]
          }
        }
      }
    } catch (e) {
      console.error('获取临时图片URL失败:', e)
    }
  },
  
  setPokemonData(pokemonData, typeIcons, traitDescription, personality, personalityList, ivRecommendation, imageUrls, shinyImageUrls) {
    const pokemon = {
      id: pokemonData.number,
      name: pokemonData.name,
      type: pokemonData.type,
      typeIcons: typeIcons,
      image: imageUrls.length > 0 ? imageUrls[0] : '',
      imageUrls: imageUrls,
      shinyImageUrls: shinyImageUrls || [],
      totalStats: parseInt(pokemonData.totalStats) || 0,
      life: parseInt(pokemonData.life) || 0,
      attack: parseInt(pokemonData.attack) || 0,
      spattack: parseInt(pokemonData.spattack) || 0,
      defense: parseInt(pokemonData.defense) || 0,
      spdefense: parseInt(pokemonData.spdefense) || 0,
      speed: parseInt(pokemonData.speed) || 0,
      traitName: pokemonData.characteristics || '无特性',
      traitDescription: traitDescription,
      traitIcon: '',
      personality: personality,
      personalityList: personalityList,
      ivRecommendation: ivRecommendation,
      ivRecommendationList: ivRecommendation ? ivRecommendation.split('、') : [],
      evolutionMethod: pokemonData.evolutionMethod ? String(pokemonData.evolutionMethod).trim() : ''
    }

    this.setData({
      pokemon: pokemon,
      loading: false
    })
  },
  
  toggleShinyMode() {
    const { isShinyMode, pokemon } = this.data
    const newMode = !isShinyMode
    
    if (newMode && pokemon.shinyImageUrls && pokemon.shinyImageUrls.length > 0) {
      this.setData({
        isShinyMode: true,
        'pokemon.image': pokemon.shinyImageUrls[0]
      })
    } else {
      this.setData({
        isShinyMode: false,
        'pokemon.image': pokemon.imageUrls && pokemon.imageUrls.length > 0 ? pokemon.imageUrls[0] : ''
      })
    }
  }
})