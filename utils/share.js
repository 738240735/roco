const appName = '洛克精灵通'

function enableShare(menus = ['shareAppMessage', 'shareTimeline']) {
  wx.showShareMenu({
    menus,
    success: () => {
      console.log('分享菜单启用成功')
    },
    fail: (err) => {
      console.error('分享菜单启用失败:', err)
    }
  })
}

function onShareAppMessage(options, config) {
  const { title = `${appName}`, path = '/pages/index/index', imageUrl = '' } = config || {}
  return {
    title,
    path,
    imageUrl
  }
}

function onShareTimeline(config) {
  const { title = `${appName}`, query = '', imageUrl = '' } = config || {}
  return {
    title,
    query,
    imageUrl
  }
}

module.exports = {
  enableShare,
  onShareAppMessage,
  onShareTimeline
}