// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { id } = event
    
    // 验证参数
    if (!id) {
      return {
        success: false,
        message: '缺少幻灯片ID'
      }
    }
    
    // 删除幻灯片
    const result = await db.collection('banners').doc(id).remove()
    
    return {
      success: true,
      data: result
    }
  } catch (error) {
    console.error('删除幻灯片失败', error)
    return {
      success: false,
      message: '删除失败',
      error
    }
  }
}