const { checkAuth } = require('../../../../utils/auth.js')

Page({
  data: {
    backgroundUrl: '',
    pokemonId: '',
    pokemonName: '',
    tempImagePath: '',
    description: '',
    shows: [],
    loading: false,
    likeLoading: []
  },

  onLoad(options) {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
    this.setData({
      backgroundUrl: '/images/91fe8a335cbff774ef0fc37eacf9980e.png'
    })

    const { pokemonId, pokemonName } = options
    this.setData({
      pokemonId: pokemonId || 'all',
      pokemonName: pokemonName || ''
    })

    this.loadPokemonShows()
  },

  onShareAppMessage() {
    const { pokemonId, pokemonName } = this.data
    return { 
      title: `${pokemonName || '精灵'}展示 - 洛克精灵通`, 
      path: `/pages/toolbox/pokedex/pokemon-show/pokemon-show?pokemonId=${pokemonId}&pokemonName=${encodeURIComponent(pokemonName || '')}`,
      imageUrl: ''
    }
  },

  onShareTimeline() {
    const { pokemonId, pokemonName } = this.data
    return { 
      title: `${pokemonName || '精灵'}展示 - 洛克精灵通`, 
      query: `pokemonId=${pokemonId}&pokemonName=${encodeURIComponent(pokemonName || '')}`,
      imageUrl: ''
    }
  },

  chooseImage() {
    if (!checkAuth()) return
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({
          tempImagePath: res.tempFilePaths[0]
        })
      }
    })
  },

  onDescriptionChange(e) {
    this.setData({
      description: e.detail.value
    })
  },

  uploadImage() {
    if (!checkAuth()) return

    if (!this.data.tempImagePath) {
      wx.showToast({ title: '请先选择图片', icon: 'none' })
      return
    }

    if (this.data.pokemonId === 'all') {
      wx.showToast({ title: '请先选择要晒的精灵', icon: 'none' })
      return
    }

    this.setData({ loading: true })

    wx.cloud.uploadFile({
      cloudPath: `pokemon-show/${Date.now()}-${Math.floor(Math.random() * 10000)}.png`,
      filePath: this.data.tempImagePath,
      success: (res) => {
        wx.cloud.callFunction({
          name: 'uploadPokemonShow',
          data: {
            fileID: res.fileID,
            pokemonId: this.data.pokemonId,
            pokemonName: this.data.pokemonName,
            description: this.data.description
          }
        }).then(res => {
          if (res.result.success) {
            wx.showToast({ title: '上传成功', icon: 'success' })
            this.setData({
              tempImagePath: '',
              description: ''
            })
            this.loadPokemonShows()
          } else {
            wx.showToast({ title: res.result.message, icon: 'none' })
          }
        }).catch(err => {
          wx.showToast({ title: '上传失败', icon: 'none' })
          console.error('上传失败:', err)
        }).finally(() => {
          this.setData({ loading: false })
        })
      },
      fail: (err) => {
        wx.showToast({ title: '图片上传失败', icon: 'none' })
        console.error('图片上传失败:', err)
        this.setData({ loading: false })
      }
    })
  },

  loadPokemonShows() {
    const db = wx.cloud.database()

    let query = db.collection('pokemonShows')

    if (this.data.pokemonId !== 'all') {
      query = query.where({ pokemonId: this.data.pokemonId })
    }

    query = query.orderBy('createdAt', 'desc')

    query.get()
      .then(res => {
        const userInfo = wx.getStorageSync('userInfo')
        const userId = userInfo ? userInfo.openid : ''

        const shows = res.data.map(item => ({
          ...item,
          liked: item.likedUsers && item.likedUsers.includes(userId)
        }))

        this.setData({ shows: shows })
      })
      .catch(err => {
        console.error('获取晒精灵列表失败:', err)
      })
  },

  toggleLike(e) {
    if (!checkAuth()) return

    const { id, liked } = e.currentTarget.dataset
    const action = liked ? 'unlike' : 'like'

    const likeLoading = this.data.likeLoading
    if (likeLoading.includes(id)) {
      return
    }

    likeLoading.push(id)
    this.setData({ likeLoading: likeLoading })

    wx.cloud.callFunction({
      name: 'likePokemonShow',
      data: {
        showId: id,
        action: action
      }
    }).then(res => {
      if (res.result.success) {
        const shows = this.data.shows.map(item => {
          if (item._id === id) {
            return {
              ...item,
              liked: !item.liked,
              likes: action === 'like' ? item.likes + 1 : item.likes - 1
            }
          }
          return item
        })
        this.setData({ shows: shows })
      } else {
        wx.showToast({ title: res.result.message, icon: 'none' })
      }
    }).catch(err => {
      wx.showToast({ title: '操作失败', icon: 'none' })
      console.error('点赞操作失败:', err)
    }).finally(() => {
      const newLikeLoading = this.data.likeLoading.filter(item => item !== id)
      this.setData({ likeLoading: newLikeLoading })
    })
  },

  previewImage(e) {
    const index = e.currentTarget.dataset.index
    const urls = this.data.shows.map(item => item.fileID)
    wx.previewImage({
      current: urls[index],
      urls: urls
    })
  },

  showRank() {
    if (!checkAuth()) return
    wx.navigateTo({
      url: '/pages/toolbox/pokedex/pokemon-show-rank/pokemon-show-rank?pokemonId=' + this.data.pokemonId + '&pokemonName=' + this.data.pokemonName
    })
  }
})