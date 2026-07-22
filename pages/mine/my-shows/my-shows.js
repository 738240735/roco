const { checkAuth } = require('../../../utils/auth.js')

Page({
  data: {
    backgroundUrl: '',
    shows: [],
    loading: true
  },

  onLoad() {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
    const app = getApp()
    if (app.globalData.backgroundUrl) {
      this.setData({
        backgroundUrl: app.globalData.backgroundUrl
      })
    } else {
      this.setData({
        backgroundUrl: '/images/91fe8a335cbff774ef0fc37eacf9980e.png'
      })
    }

    app.onLoginSuccess(() => {
      if (!checkAuth({ showToast: false })) {
        checkAuth()
        return
      }
      this.loadMyShows()
    })
  },

  onShareAppMessage() {
    return { title: '洛克精灵通', path: '/pages/mine/my-shows/my-shows', imageUrl: '' }
  },

  onShareTimeline() {
    return { title: '洛克精灵通', query: '', imageUrl: '' }
  },

  loadMyShows() {
    this.setData({ loading: true })

    const userInfo = wx.getStorageSync('userInfo')
    if (!userInfo || !userInfo.openid) {
      this.setData({ loading: false, shows: [] })
      return
    }

    const userId = userInfo.openid

    const db = wx.cloud.database()
    db.collection('pokemonShows')
      .where({ userId: userId })
      .orderBy('createdAt', 'desc')
      .get()
      .then(res => {
        const shows = res.data.map(item => {
          const createdAt = new Date(item.createdAt)
          const formattedDate = `${createdAt.getFullYear()}-${(createdAt.getMonth() + 1).toString().padStart(2, '0')}-${createdAt.getDate().toString().padStart(2, '0')} ${createdAt.getHours().toString().padStart(2, '0')}:${createdAt.getMinutes().toString().padStart(2, '0')}`
          
          return {
            ...item,
            createdAt: formattedDate,
            liked: item.likedUsers && item.likedUsers.includes(userId)
          }
        })

        this.setData({ shows: shows, loading: false })
      })
      .catch(err => {
        console.error('获取晒精灵列表失败:', err)
        this.setData({ loading: false, shows: [] })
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

  onPullDownRefresh() {
    const app = getApp()
    app.onLoginSuccess(() => {
      this.loadMyShows()
    })
    setTimeout(() => {
      wx.stopPullDownRefresh()
    }, 1000)
  }
})