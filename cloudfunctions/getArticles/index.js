// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { type, page = 1, limit = 10 } = event
    console.log('获取文章列表参数:', { type, page, limit })
    
    // 构建查询
    let query = db.collection('strategies')
    
    // 构建查询条件
    const queryCondition = { status: 'published' }
    if (type) {
      queryCondition.type = type
    }
    
    query = query.where(queryCondition)
    
    // 计算偏移量
    const offset = (page - 1) * limit
    
    // 查询文章列表
    const result = await query
      .orderBy('createdAt', 'desc')
      .skip(offset)
      .limit(limit)
      .get()
    console.log('获取文章列表成功:', result.data.length, '条数据')
    
    // 获取总数
    const totalResult = await db.collection('strategies')
      .where(queryCondition)
      .count()
    console.log('获取文章总数成功:', totalResult.total)
    
    return {
      success: true,
      data: {
        list: result.data,
        total: totalResult.total,
        page,
        limit
      }
    }
  } catch (error) {
    console.error('获取资讯/攻略列表失败', error)
    // 如果集合不存在，返回空列表
    if (error.errCode === -502005) {
      console.log('strategies集合不存在，返回空列表')
      return {
        success: true,
        data: {
          list: [],
          total: 0,
          page: event.page || 1,
          limit: event.limit || 10
        }
      }
    }
    return {
      success: false,
      message: '获取失败',
      error: error.errCode
    }
  }
}
