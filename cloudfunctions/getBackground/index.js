// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    // 固定的背景图片文件ID
    // 注意：这里需要替换为实际的文件ID
    const fileID = 'cloud://cloud1-4gjod5pd42c06fa6.636c-cloud1-4gjod5pd42c06fa6/background/1776331362388.png'
    
    // 获取文件的临时链接
    const result = await cloud.getTempFileURL({
      fileList: [fileID]
    })
    
    return {
      success: true,
      message: '获取背景图链接成功',
      data: {
        fileUrl: result.fileList[0].tempFileURL
      }
    }
  } catch (error) {
    console.error('获取背景图链接失败:', error)
    return {
      success: false,
      message: '获取背景图链接失败'
    }
  }
}
