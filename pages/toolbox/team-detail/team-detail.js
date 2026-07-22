Page({
  data: {
    team: null,
    loading: false,
    backgroundUrl: '',
    propertyIcons: {}
  },
  
  onLoad(options) {
    // 获取全局背景图
    const app = getApp()
    this.setData({
      backgroundUrl: app.globalData.backgroundUrl || '/images/bg.png'
    })
    
    // 加载属性图标
    this.loadPropertyIcons()
    
    const { id } = options
    if (id) {
      this.loadTeamDetail(id)
    } else {
      this.setData({
        team: null,
        loading: false
      })
    }
  },
  
  // 加载属性图标
  loadPropertyIcons() {
    wx.cloud.callFunction({
      name: 'getPropertyIcons',
      success: (res) => {
        if (res.result.success) {
          const propertyIcons = {}
          res.result.data.forEach(item => {
            propertyIcons[item.name] = item.icon
          })
          this.setData({ propertyIcons })
        }
      },
      fail: (err) => {
        console.error('加载属性图标失败', err)
      }
    })
  },
  
  // 加载阵容详情
  loadTeamDetail(id) {
    this.setData({ loading: true, team: null })
    
    wx.cloud.callFunction({
      name: 'getTeamDetail',
      data: {
        id
      },
      success: res => {
        if (res.result.success) {
          const teamData = res.result.data || {}
          // 处理优势信息，将字符串分割为数组
          if (teamData.advantages) {
            teamData.advantagesList = teamData.advantages.split('\n').filter(item => item.trim())
          } else {
            teamData.advantagesList = []
          }
          // 检查精灵数据中的技能字段，并为没有技能的精灵添加默认技能
          if (teamData.pokemons) {
            teamData.pokemons.forEach((pokemon, index) => {
              // 如果精灵没有技能字段，添加默认技能
              if (!pokemon.skill || pokemon.skill.length === 0) {
                pokemon.skill = '技能1,技能2,技能3,技能4'
              }
              // 将技能字符串分割为数组
              if (typeof pokemon.skill === 'string') {
                pokemon.skillsArray = pokemon.skill.split(',').map(skill => skill.trim())
              } else if (Array.isArray(pokemon.skill)) {
                pokemon.skillsArray = pokemon.skill.map(skill => skill.trim())
              } else {
                pokemon.skillsArray = ['技能1', '技能2', '技能3', '技能4']
              }
            })
          }
          this.setData({
            team: teamData,
            loading: false
          })
        } else {
          this.setData({
            team: null,
            loading: false
          })
        }
      },
      fail: error => {
        this.setData({
          team: null,
          loading: false
        })
      }
    })
  },

  // 下拉刷新
  onPullDownRefresh() {
    // 获取当前页面的 id 参数
    const pages = getCurrentPages()
    const currentPage = pages[pages.length - 1]
    const id = currentPage.options.id
    
    if (id) {
      // 重新加载数据
      this.loadTeamDetail(id)
    }
    
    // 停止下拉刷新
    setTimeout(() => {
      wx.stopPullDownRefresh()
    }, 1000)
  },

  // 转发给朋友
  onShareAppMessage() {
    const team = this.data.team
    return {
      title: team ? team.name : '精彩阵容',
      path: `/pages/toolbox/team-detail/team-detail?id=${this.getCurrentPageId()}`,
      imageUrl: team?.imageUrl || ''
    }
  },

  // 分享到朋友圈
  onShareTimeline() {
    const team = this.data.team
    return {
      title: team ? team.name : '精彩阵容',
      query: `id=${this.getCurrentPageId()}`,
      imageUrl: team?.imageUrl || ''
    }
  },

  // 获取当前页面的 id
  getCurrentPageId() {
    const pages = getCurrentPages()
    const currentPage = pages[pages.length - 1]
    return currentPage.options.id || ''
  }
})