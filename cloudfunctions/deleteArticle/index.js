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
        message: '缺少文章ID'
      }
    }
    
    // 删除文章
    const result = await db.collection('strategies').doc(id).remove()
    
    return {
      success: true,
      data: result
    }
  } catch (error) {
    console.error('删除资讯/攻略失败', error)
    return {
      success: false,
      message: '删除失败',
      error
    }
  }
}