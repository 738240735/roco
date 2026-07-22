const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

exports.main = async (event, context) => {
  try {
    const { ids } = event

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return {
        success: false,
        message: '请选择要删除的精灵'
      }
    }

    const idSet = new Set(ids.map(id => String(id).trim()).filter(id => id))
    
    if (idSet.size === 0) {
      return {
        success: false,
        message: '请选择有效的精灵'
      }
    }

    const idArray = Array.from(idSet)
    const totalToDelete = idArray.length
    let successCount = 0
    const failedIds = []

    const batchSize = 10
    for (let i = 0; i < idArray.length; i += batchSize) {
      const batch = idArray.slice(i, i + batchSize)
      const batchPromises = batch.map(id => {
        return db.collection('pokemons').doc(id).remove()
          .then(result => ({ id, success: result.stats.removed > 0 }))
          .catch(error => {
            console.error(`删除精灵 ${id} 失败:`, error)
            return { id, success: false }
          })
      })
      
      const results = await Promise.all(batchPromises)
      results.forEach(result => {
        if (result.success) {
          successCount++
        } else {
          failedIds.push(result.id)
        }
      })
    }

    if (successCount === 0) {
      return {
        success: false,
        message: '批量删除失败，所有精灵均未删除成功'
      }
    }

    let message = `成功删除 ${successCount} 个精灵`
    if (failedIds.length > 0) {
      message += `，${failedIds.length} 个删除失败`
    }

    return {
      success: true,
      message: message,
      data: {
        total: totalToDelete,
        success: successCount,
        failed: failedIds.length,
        failedIds: failedIds
      }
    }
  } catch (error) {
    console.error('批量删除精灵失败:', error)
    return {
      success: false,
      message: '批量删除失败: ' + error.message
    }
  }
}