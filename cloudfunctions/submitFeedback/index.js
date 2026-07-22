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
    const { type, content, contact, createdAt } = event
    
    // 验证参数
    if (!content) {
      return {
        success: false,
        message: '反馈内容不能为空'
      }
    }
    
    // 保存反馈到数据库
    const result = await feedbackCollection.add({
      data: {
        type,
        content,
        contact,
        createdAt,
        status: 'pending', // 待处理状态
        read: false // 未读状态
      }
    })
    
    return {
      success: true,
      message: '反馈提交成功',
      data: {
        id: result._id
      }
    }
  } catch (error) {
    console.error('提交反馈失败:', error)
    return {
      success: false,
      message: '提交反馈失败，请稍后重试'
    }
  }
}