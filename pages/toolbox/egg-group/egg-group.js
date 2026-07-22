Page({
  data: {
    loading: true,
    eggGroups: [],
    backgroundUrl: ''
  },
  
  onLoad() {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
    // 获取全局背景图
    const app = getApp()
    this.setData({
      backgroundUrl: app.globalData.backgroundUrl || '/images/bg.png'
    })
    this.loadEggGroups()
  },

  onShareAppMessage() {
    return { title: '洛克精灵通', path: '/pages/toolbox/egg-group/egg-group', imageUrl: '' }
  },

  onShareTimeline() {
    return { title: '洛克精灵通', query: '', imageUrl: '' }
  },
  
  // 加载蛋组数据
  loadEggGroups() {
    this.setData({ loading: true })
    
    // 从云数据库获取蛋组数据
    wx.cloud.callFunction({
      name: 'manageEggGroups',
      data: { action: 'getAll' },
      success: res => {
        console.log('获取蛋组数据:', res)
        if (res.result.success) {
          const eggGroupData = res.result.data
          
          // 获取所有精灵数据，用于查找图片
          wx.cloud.callFunction({
            name: 'getPokemons',
            data: {
              page: 1,
              pageSize: 1000
            },
            success: res => {
              if (res.result.success) {
                const allPokemons = res.result.data.list
                const pokemonMap = {}
                
                // 创建精灵名称到精灵数据的映射
                allPokemons.forEach(pokemon => {
                  pokemonMap[pokemon.name] = pokemon
                })
                
                // 为每个蛋组的精灵添加图片信息
                const eggGroupsWithImages = eggGroupData.map(group => {
                  const pokemonsWithImages = group.pokemons.map(pokemonName => {
                    const pokemonData = pokemonMap[pokemonName]
                    return {
                      name: pokemonName,
                      imageUrl: pokemonData ? pokemonData.imageUrl : ''
                    }
                  })
                  return {
                    name: group.name,
                    pokemons: pokemonsWithImages
                  }
                })
                
                this.setData({
                  eggGroups: eggGroupsWithImages,
                  loading: false
                })
              } else {
                this.setData({ loading: false })
              }
            },
            fail: error => {
              this.setData({ loading: false })
            }
          })
        } else {
          this.setData({ loading: false })
        }
      },
      fail: error => {
        console.error('获取蛋组数据失败:', error)
        this.setData({ loading: false })
      }
    })
  }
})