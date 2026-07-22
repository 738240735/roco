// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    // 查询幻灯片列表
    const result = await db.collection('banners')
      .orderBy('sort', 'asc')
      .get()
    
    return {
      success: true,
      data: result.data
    }
  } catch (error) {
    console.error('获取幻灯片失败', error)
    // 如果集合不存在，返回空列表
    if (error.errCode === -502005) {
      return {
        success: true,
        data: []
      }
    }
    return {
      success: false,
      message: '获取失败',
      error
    }
  }
}
