Page({
  data: {
    size: '',
    weight: '',
    result: [],
    loading: false,
    hasSearched: false,
    eggData: [],
    pokemons: [],
    eggDataLoading: false
  },
  
  onLoad() {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
    this.loadEggData()
    this.loadPokemons()
  },

  onShareAppMessage() {
    return { title: '洛克精灵通', path: '/pages/toolbox/egg-query/egg-query', imageUrl: '' }
  },

  onShareTimeline() {
    return { title: '洛克精灵通', query: '', imageUrl: '' }
  },
  
  loadPokemons() {
    wx.removeStorageSync('pokemons')
    
    wx.cloud.callFunction({
      name: 'getPokemons',
      data: {
        page: 1,
        pageSize: 1000
      }
    }).then(res => {
      console.log('云函数返回结果:', res)
      if (res.result.success) {
        console.log('精灵数据列表:', res.result.data.list)
        const newPokemons = res.result.data.list.map(item => ({
          id: Number(item.number),
          name: item.name,
          image: item.imageUrls && item.imageUrls.length > 0 ? item.imageUrls[0] : item.imageUrl || ''
        }))
        
        this.setData({
          pokemons: newPokemons
        })
        
        console.log('加载精灵完成，共', newPokemons.length, '个精灵')
        console.log('加载的精灵数据示例:', newPokemons.slice(0, 3))
        
        wx.setStorageSync('pokemons', newPokemons)
      }
    }).catch(err => {
      console.error('加载精灵失败:', err)
    })
  },
  
  loadEggData() {
    this.setData({ eggDataLoading: true })
    
    wx.cloud.callFunction({
      name: 'manageEggData',
      data: { action: 'getAll' },
      success: (res) => {
        console.log('获取蛋数据:', res)
        if (res.result.success && res.result.data && res.result.data.length > 0) {
          this.setData({
            eggData: res.result.data
          })
          wx.setStorageSync('eggData', res.result.data)
        } else {
          this.loadEggDataFromCache()
        }
        this.setData({ eggDataLoading: false })
      },
      fail: (err) => {
        console.error('加载蛋数据失败:', err)
        this.loadEggDataFromCache()
        this.setData({ eggDataLoading: false })
      }
    })
  },
  
  loadEggDataFromCache() {
    const cachedEggData = wx.getStorageSync('eggData')
    if (cachedEggData && cachedEggData.length > 0) {
      this.setData({
        eggData: cachedEggData
      })
      console.log('从本地缓存加载蛋数据，共', cachedEggData.length, '条')
    }
  },
  
  onSizeChange(e) {
    this.setData({ size: e.detail.value })
  },
  
  onWeightChange(e) {
    this.setData({ weight: e.detail.value })
  },
  
  feedbackResult() {
    wx.showToast({ title: '反馈功能开发中', icon: 'none' })
  },
  
  queryPokemon() {
    const { size, weight, eggData, pokemons } = this.data
    
    if (!size || !weight) {
      wx.showToast({ title: '请输入尺寸和重量', icon: 'none' })
      return
    }
    
    const sizeNum = parseFloat(size)
    const weightNum = parseFloat(weight)
    
    if (isNaN(sizeNum) || isNaN(weightNum)) {
      wx.showToast({ title: '请输入有效的数字', icon: 'none' })
      return
    }
    
    if (eggData.length === 0) {
      wx.showToast({ title: '蛋数据加载中，请稍后', icon: 'none' })
      return
    }
    
    this.setData({ loading: true })
    
    setTimeout(() => {
      let result = eggData.filter(item => {
        return sizeNum >= item.sizeMin && sizeNum <= item.sizeMax && 
               weightNum >= item.weightMin && weightNum <= item.weightMax
      })
      
      result = result.map(item => {
        const pokemon = pokemons.find(p => p.name === item.name)
        return {
          ...item,
          image: pokemon ? pokemon.image : '',
          displayNumber: pokemon ? pokemon.id : item.number
        }
      })
      
      const cloudUrls = result.filter(item => item.image && item.image.startsWith('cloud://')).map(item => item.image)
      
      if (cloudUrls.length > 0) {
        wx.cloud.getTempFileURL({
          fileList: cloudUrls,
          success: (res) => {
            if (res.fileList) {
              const tempUrlMap = {}
              res.fileList.forEach(item => {
                if (item.tempFileURL) {
                  tempUrlMap[item.fileID] = item.tempFileURL
                }
              })
              
              const updatedResult = result.map(item => {
                if (item.image && item.image.startsWith('cloud://') && tempUrlMap[item.image]) {
                  return {
                    ...item,
                    image: tempUrlMap[item.image]
                  }
                }
                return item
              })
              
              this.setData({
                result: updatedResult
              })
            }
          },
          fail: (err) => {
            console.error('获取图片临时链接失败', err)
          }
        })
      }
      
      if (result.length > 0) {
        result[0].percent = 57.9
        if (result.length > 1) {
          result[1].percent = 42.1
        }
        for (let i = 2; i < result.length; i++) {
          result[i].percent = 8.6
        }
      }
      
      this.setData({
        result,
        loading: false,
        hasSearched: true
      })
    }, 500)
  }
})