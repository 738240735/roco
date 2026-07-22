// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const feedbackCollection = db.collection('feedbacks')

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { page = 1, pageSize = 20 } = event
    
    // 计算偏移量
    const offset = (page - 1) * pageSize
    
    // 查询反馈列表，按创建时间倒序
    const result = await feedbackCollection
      .orderBy('createdAt', 'desc')
      .skip(offset)
      .limit(pageSize)
      .get()
    
    // 获取总记录数
    const countResult = await feedbackCollection.count()
    
    return {
      success: true,
      message: '获取反馈列表成功',
      data: {
        list: result.data,
        total: countResult.total
      }
    }
  } catch (error) {
    console.error('获取反馈列表失败:', error)
    return {
      success: false,
      message: '获取反馈列表失败，请稍后重试'
    }
  }
}