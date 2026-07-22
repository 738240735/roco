const { checkAuth } = require('../../utils/auth.js')

Page({
  data: {},

  onLoad() {
    this.enableShare()
  },
  
  enableShare() {
    wx.showShareMenu({
      menus: ['shareAppMessage', 'shareTimeline'],
      success: () => {
        console.log('分享菜单启用成功')
      },
      fail: (err) => {
        console.error('分享菜单启用失败:', err)
      }
    })
  },

  navigateToTeamBuilder() {
    if (!checkAuth()) return
    wx.navigateTo({
      url: '/pages/toolbox/team-builder/team-builder'
    })
  },

  navigateToPokedex() {
    if (!checkAuth()) return
    wx.navigateTo({
      url: '/pages/toolbox/pokedex/pokedex'
    })
  },

  navigateToCalculator() {
    if (!checkAuth()) return
    wx.navigateTo({
      url: '/pages/toolbox/calculator/calculator'
    })
  },

  navigateToEggQuery() {
    if (!checkAuth()) return
    wx.navigateTo({
      url: '/pages/toolbox/egg-query/egg-query'
    })
  },

  navigateToEggGroup() {
    if (!checkAuth()) return
    wx.navigateTo({
      url: '/pages/toolbox/egg-group/egg-group'
    })
  },

  navigateToPokemonShow() {
    if (!checkAuth()) return
    wx.navigateTo({
      url: '/pages/toolbox/pokedex/pokemon-show/pokemon-show'
    })
  },

  navigateToCipherTranslate() {
    if (!checkAuth()) return
    wx.navigateTo({
      url: '/pages/toolbox/cipher-translate/cipher-translate'
    })
  },

  onShareAppMessage() {
    return {
      title: '洛克精灵通 - 工具箱',
      path: '/pages/toolbox/toolbox',
      imageUrl: ''
    }
  },

  onShareTimeline() {
    return {
      title: '洛克精灵通 - 工具箱',
      query: '',
      imageUrl: ''
    }
  }
})