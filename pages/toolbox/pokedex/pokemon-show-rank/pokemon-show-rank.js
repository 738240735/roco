Page({
  data: {
    backgroundUrl: '',
    pokemonId: '',
    pokemonName: '',
    rankList: [],
    loading: false
  },

  onLoad(options) {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
    // 获取全局背景图链接
    const app = getApp()
    if (app.globalData.backgroundUrl) {
      this.setData({
        backgroundUrl: app.globalData.backgroundUrl
      })
    } else {
      // 设置默认背景图
      this.setData({
        backgroundUrl: '/images/91fe8a335cbff774ef0fc37eacf9980e.png'
      })
    }

    const { pokemonId, pokemonName } = options
    this.setData({
      pokemonId: pokemonId || 'all',
      pokemonName: pokemonName || '全部分享'
    })

    this.loadRankList()
  },

  onShareAppMessage() {
    const { pokemonId, pokemonName } = this.data
    return { 
      title: `${pokemonName || '全部分享'}排行榜 - 洛克精灵通`, 
      path: `/pages/toolbox/pokedex/pokemon-show-rank/pokemon-show-rank?pokemonId=${pokemonId}&pokemonName=${encodeURIComponent(pokemonName || '')}`,
      imageUrl: ''
    }
  },

  onShareTimeline() {
    const { pokemonId, pokemonName } = this.data
    return { 
      title: `${pokemonName || '全部分享'}排行榜 - 洛克精灵通`, 
      query: `pokemonId=${pokemonId}&pokemonName=${encodeURIComponent(pokemonName || '')}`,
      imageUrl: ''
    }
  },

  // 加载排行榜数据
  loadRankList() {
    this.setData({ loading: true })

    const db = wx.cloud.database()

    let query = db.collection('pokemonShows')

    // 如果不是"all"，则按精灵ID筛选
    if (this.data.pokemonId !== 'all') {
      query = query.where({ pokemonId: this.data.pokemonId })
    }

    query = query.orderBy('likes', 'desc').limit(30)

    query.get()
      .then(res => {
        this.setData({ rankList: res.data })
      })
      .catch(err => {
        console.error('获取排行榜失败:', err)
        wx.showToast({ title: '获取排行榜失败', icon: 'none' })
      })
      .finally(() => {
        this.setData({ loading: false })
      })
  },

  // 预览图片
  previewImage(e) {
    const index = e.currentTarget.dataset.index
    const urls = this.data.rankList.map(item => item.fileID)
    wx.previewImage({
      current: urls[index],
      urls: urls
    })
  }
})
