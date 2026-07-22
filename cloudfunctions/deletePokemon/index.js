const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

exports.main = async (event, context) => {
  try {
    const { id } = event

    if (!id) {
      return {
        success: false,
        message: '精灵ID为必填项'
      }
    }

    const idStr = String(id).trim()

    if (!idStr) {
      return {
        success: false,
        message: '精灵ID不能为空'
      }
    }

    const result = await db.collection('pokemons').doc(idStr).remove()

    if (result.stats.removed > 0) {
      return {
        success: true,
        message: '精灵删除成功',
        data: result
      }
    } else {
      return {
        success: false,
        message: '删除失败，精灵不存在或已被删除'
      }
    }
  } catch (error) {
    console.error('删除精灵失败:', error)
    return {
      success: false,
      message: '删除精灵失败: ' + error.message
    }
  }
}