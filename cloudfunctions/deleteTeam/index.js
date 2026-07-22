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
        message: '阵容ID为必填项'
      }
    }
    
    // 删除阵容
    const result = await db.collection('teams').doc(id).remove()
    
    return {
      success: true,
      message: '阵容删除成功',
      data: result
    }
  } catch (error) {
    console.error('删除阵容失败:', error)
    return {
      success: false,
      message: '删除阵容失败'
    }
  }
}