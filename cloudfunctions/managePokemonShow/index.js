// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { action, showId, page = 1, pageSize = 20 } = event
    
    if (action === 'list') {
      // 获取晒精灵列表
      const skip = (page - 1) * pageSize
      const result = await db.collection('pokemonShows')
        .orderBy('createdAt', 'desc')
        .skip(skip)
        .limit(pageSize)
        .get()
      
      const total = await db.collection('pokemonShows').count()
      
      return {
        success: true,
        message: '获取列表成功',
        data: {
          list: result.data,
          total: total.total
        }
      }
    } else if (action === 'delete') {
      // 删除晒精灵记录
      if (!showId) {
        return {
          success: false,
          message: '缺少记录ID'
        }
      }
      
      const result = await db.collection('pokemonShows').doc(showId).remove()
      
      return {
        success: true,
        message: '删除成功',
        data: result
      }
    } else {
      return {
        success: false,
        message: '无效的操作'
      }
    }
  } catch (error) {
    console.error('操作失败:', error)
    return {
      success: false,
      message: '操作失败'
    }
  }
}
