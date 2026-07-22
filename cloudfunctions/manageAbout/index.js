const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

exports.main = async (event, context) => {
  const { action, data } = event
  
  try {
    if (action === 'get') {
      try {
        const result = await db.collection('about').get()
        if (result.data.length > 0) {
          return {
            success: true,
            data: result.data[0]
          }
        } else {
          return {
            success: true,
            data: null
          }
        }
      } catch (e) {
        console.error('查询about集合失败:', e)
        return {
          success: true,
          data: null
        }
      }
    } else if (action === 'save') {
      if (!data) {
        return {
          success: false,
          message: '参数错误，data不能为空'
        }
      }
      
      try {
        const result = await db.collection('about').get()
        
        if (result.data.length > 0) {
          await db.collection('about').doc(result.data[0]._id).update({
            data: data
          })
        } else {
          await db.collection('about').add({
            data: data
          })
        }
        
        return {
          success: true,
          message: '保存成功'
        }
      } catch (e) {
        console.error('保存about数据失败:', e)
        
        if (e.errCode === -502001) {
          return {
            success: false,
            message: '数据库权限不足，请检查云开发控制台权限设置'
          }
        }
        
        return {
          success: false,
          message: '保存失败: ' + e.message
        }
      }
    } else {
      return {
        success: false,
        message: '无效的操作类型: ' + action
      }
    }
  } catch (error) {
    console.error('操作失败:', error)
    return {
      success: false,
      message: '操作失败: ' + error.message
    }
  }
}