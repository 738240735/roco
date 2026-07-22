 // 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { id } = event
    
    // 验证必填字段
    if (!id) {
      return {
        success: false,
        message: '精灵ID为必填项'
      }
    }
    
    // 获取精灵详情
    const result = await db.collection('pokemons').doc(id).get()
    
    if (!result.data) {
      return {
        success: false,
        message: '精灵不存在'
      }
    }
    
    return {
      success: true,
      message: '获取精灵详情成功',
      data: result.data
    }
  } catch (error) {
    console.error('获取精灵详情失败:', error)
    return {
      success: false,
      message: '获取精灵详情失败'
    }
  }
}