// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { image, sort } = event
    
    // 验证参数
    if (!image) {
      return {
        success: false,
        message: '缺少图片链接'
      }
    }
    
    // 添加幻灯片
    const result = await db.collection('banners').add({
      data: {
        image,
        sort: sort || 0,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    })
    
    return {
      success: true,
      data: result
    }
  } catch (error) {
    console.error('添加幻灯片失败', error)
    // 如果集合不存在，返回失败信息
    return {
      success: false,
      message: '添加失败',
      error
    }
  }
}
