const TYPE_MAP = {
  '普通': 'normal',
  '火': 'fire',
  '水': 'water',
  '电': 'electric',
  '草': 'grass',
  '冰': 'ice',
  '格斗': 'fighting',
  '武': 'fighting',
  '毒': 'poison',
  '地面': 'ground',
  '地': 'ground',
  '飞行': 'flying',
  '翼': 'flying',
  '超能': 'psychic',
  '幻': 'psychic',
  '虫': 'bug',
  '岩石': 'rock',
  '幽灵': 'ghost',
  '幽': 'ghost',
  '龙': 'dragon',
  '恶': 'dark',
  '钢': 'steel',
  '机械': 'steel',
  '妖精': 'fairy',
  '萌': 'fairy',
  '光': 'light',
  '首领': 'leader'
}

const TYPE_TO_NAME_MAP = {
  'normal': '普通',
  'fire': '火',
  'water': '水',
  'electric': '电',
  'grass': '草',
  'ice': '冰',
  'fighting': '武',
  'poison': '毒',
  'ground': '地',
  'flying': '翼',
  'psychic': '幻',
  'bug': '虫',
  'rock': '岩石',
  'ghost': '幽',
  'dragon': '龙',
  'dark': '恶',
  'steel': '机械',
  'fairy': '萌',
  'light': '光',
  'leader': '首领'
}

Page({
  data: {
    pokemons: [],
    filteredPokemons: [],
    loading: false,
    total: 0,
    page: 1,
    pageSize: 21,
    totalPages: 1,
    properties: [
      { name: '普通', icon: '' },
      { name: '草', icon: '' },
      { name: '火', icon: '' },
      { name: '水', icon: '' },
      { name: '光', icon: '' },
      { name: '地', icon: '' },
      { name: '冰', icon: '' },
      { name: '龙', icon: '' },
      { name: '电', icon: '' },
      { name: '毒', icon: '' },
      { name: '虫', icon: '' },
      { name: '武', icon: '' },
      { name: '翼', icon: '' },
      { name: '萌', icon: '' },
      { name: '幽', icon: '' },
      { name: '恶', icon: '' },
      { name: '机械', icon: '' },
      { name: '幻', icon: '' },
      { name: '首领', icon: '' }
    ],
    searchKeyword: '',
    currentFilterType: ''
  },
  
  onLoad() {
    this.loadPropertyIcons()
    this.loadPokemons()
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
  },
  
  loadPropertyIcons() {
    wx.cloud.callFunction({
      name: 'getPropertyIcons',
      success: (res) => {
        if (res.result.success) {
          const propertyIcons = res.result.data
          const properties = [...this.data.properties]
          propertyIcons.forEach(iconInfo => {
            const index = properties.findIndex(p => p.name === iconInfo.name)
            if (index !== -1) {
              properties[index].icon = iconInfo.icon
            }
          })
          this.setData({ properties })
        }
      },
      fail: (err) => {
        console.error('加载属性图标失败', err)
      }
    })
  },
  
  loadPokemons(page = 1) {
    if (this.data.loading) return
    this.setData({ loading: true })
    
    const data = { page, pageSize: this.data.pageSize }
    if (this.data.currentFilterType) {
      data.type = this.data.currentFilterType
    }
    if (this.data.searchKeyword) {
      data.keyword = this.data.searchKeyword
    }
    
    wx.cloud.callFunction({
      name: 'getPokemons',
      data: data,
      timeout: 20000
    }).then(res => {
      if (res.result.success) {
        const list = res.result.data.list
        const total = res.result.data.total
        
        const newPokemons = list.map(item => {
          const types = []
          if (item.type) {
            types.push(TYPE_MAP[item.type] || item.type.toLowerCase())
          }
          if (item.subType) {
            types.push(TYPE_MAP[item.subType] || item.subType.toLowerCase())
          }
          const imageUrl = item.imageUrls && item.imageUrls.length > 0 ? item.imageUrls[0] : item.imageUrl || ''
          return {
            id: item.number,
            name: item.name,
            types: types.length > 0 ? types : ['normal'],
            image: imageUrl,
            cloudImage: imageUrl,
            quality: item.quality
          }
        })
        
        const uniquePokemons = this.uniquePokemons(newPokemons)
        const totalPages = Math.ceil(total / this.data.pageSize)
        
        this.setData({
          pokemons: uniquePokemons,
          filteredPokemons: uniquePokemons,
          total: total,
          page: page,
          totalPages: totalPages,
          loading: false
        }, () => {
          setTimeout(() => {
            wx.pageScrollTo({
              scrollTop: 0,
              duration: 300
            })
          }, 100)
        })
        this.convertCloudUrls(uniquePokemons)
      } else {
        console.error('云函数返回失败:', res.result.message)
        this.setData({ loading: false })
      }
    }).catch(err => {
      console.error('加载精灵失败:', err)
      this.setData({ loading: false })
    })
  },
  
  goToPage(page) {
    if (page < 1 || page > this.data.totalPages || page === this.data.page) return
    this.setData({ page: page })
    this.loadPokemons(page)
  },
  
  goToFirst() {
    this.goToPage(1)
  },
  
  goToPrev() {
    this.goToPage(this.data.page - 1)
  },
  
  goToNext() {
    this.goToPage(this.data.page + 1)
  },
  
  goToLast() {
    this.goToPage(this.data.totalPages)
  },
  
  applyFilters(pokemons) {
    let filtered = pokemons
    
    if (this.data.searchKeyword) {
      filtered = filtered.filter(p => {
        return p.name.includes(this.data.searchKeyword) || p.id.includes(this.data.searchKeyword)
      })
    }
    
    if (this.data.currentFilterType) {
      filtered = filtered.filter(p => p.types.includes(this.data.currentFilterType))
    }
    
    return filtered
  },
  
  onSearch(e) {
    const keyword = e.detail.value
    this.setData({ 
      searchKeyword: keyword,
      page: 1
    })
    this.loadPokemons(1)
  },
  
  filterByType(e) {
    const type = e.currentTarget.dataset.type
    if (this.data.currentFilterType === type) {
      this.setData({ currentFilterType: '', page: 1 })
    } else {
      this.setData({ currentFilterType: type, page: 1 })
    }
    this.loadPokemons(1)
  },
  
  navigateToPokemonDetail(e) {
    const name = e.currentTarget.dataset.name
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: './pokemon-detail/pokemon-detail?name=' + encodeURIComponent(name) + '&id=' + id
    })
  },
  
  onPullDownRefresh() {
    this.setData({ searchKeyword: '', currentFilterType: '', page: 1 })
    this.loadPokemons(1)
    setTimeout(() => wx.stopPullDownRefresh(), 1000)
  },
  
  convertCloudUrls(pokemons) {
    const cloudUrls = pokemons
      .map(p => p.cloudImage)
      .filter(url => url && url.startsWith('cloud://'))
    
    if (cloudUrls.length === 0) return
    
    const batchSize = 50
    for (let i = 0; i < cloudUrls.length; i += batchSize) {
      const batch = cloudUrls.slice(i, i + batchSize)
      this.getTempUrls(batch)
    }
  },
  
  getTempUrls(fileList) {
    wx.cloud.getTempFileURL({
      fileList: fileList,
      success: (res) => {
        if (res.fileList) {
          const tempUrlMap = {}
          res.fileList.forEach(item => {
            if (item.tempFileURL) {
              tempUrlMap[item.fileID] = item.tempFileURL
            }
          })
          
          this.setData({
            pokemons: this.data.pokemons.map(p => {
              if (p.cloudImage && p.cloudImage.startsWith('cloud://') && tempUrlMap[p.cloudImage]) {
                return { ...p, image: tempUrlMap[p.cloudImage] }
              }
              return p
            })
          })
        }
      },
      fail: (err) => {
        console.error('获取临时URL失败:', err)
      }
    })
  },

  onShareAppMessage() {
    return { title: '洛克精灵通 - 精灵图鉴', path: '/pages/toolbox/pokedex/pokedex', imageUrl: '' }
  },

  onShareTimeline() {
    return { title: '洛克精灵通 - 精灵图鉴', query: '', imageUrl: '' }
  },
  
  uniquePokemons(pokemons) {
    const uniqueMap = new Map()
    for (const pokemon of pokemons) {
      const key = `${String(pokemon.id).trim()}_${String(pokemon.name).trim()}`
      if (!uniqueMap.has(key)) {
        uniqueMap.set(key, pokemon)
      }
    }
    return Array.from(uniqueMap.values())
  }
})