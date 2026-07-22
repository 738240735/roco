// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { showId, action } = event
    const userInfo = cloud.getWXContext()
    const userId = userInfo.OPENID
    
    // 验证必填字段
    if (!showId || !action) {
      return {
        success: false,
        message: '缺少必要参数'
      }
    }
    
    // 查找晒精灵记录
    const show = await db.collection('pokemonShows').doc(showId).get()
    if (!show.data) {
      return {
        success: false,
        message: '记录不存在'
      }
    }
    
    let updateData
    if (action === 'like') {
      // 检查是否已经点赞
      if (show.data.likedUsers && show.data.likedUsers.includes(userId)) {
        return {
          success: false,
          message: '已经点赞过了'
        }
      }
      // 点赞
      updateData = {
        likes: _.inc(1),
        likedUsers: _.addToSet(userId),
        updatedAt: new Date()
      }
    } else if (action === 'unlike') {
      // 检查是否已经取消点赞
      if (!show.data.likedUsers || !show.data.likedUsers.includes(userId)) {
        return {
          success: false,
          message: '还没有点赞'
        }
      }
      // 取消点赞
      updateData = {
        likes: _.inc(-1),
        likedUsers: _.pull(userId),
        updatedAt: new Date()
      }
    } else {
      return {
        success: false,
        message: '无效的操作'
      }
    }
    
    // 更新点赞状态
    const result = await db.collection('pokemonShows').doc(showId).update({
      data: updateData
    })
    
    return {
      success: true,
      message: action === 'like' ? '点赞成功' : '取消点赞成功',
      data: result
    }
  } catch (error) {
    console.error('操作失败:', error)
    return {
      success: false,
      message: '操作失败'
    }
  }
}
