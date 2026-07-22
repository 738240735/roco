// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { name, number, quality, type, subType, location, characteristics, skills, imageUrls, shinyImageUrls, totalStats, life, attack, spattack, defense, spdefense, speed, personality, ivRecommendation, evolutionMethod } = event
    
    const trimmedName = String(name).trim()
    const trimmedNumber = String(number).trim()
    
    if (!trimmedName || !trimmedNumber || !quality) {
      return {
        success: false,
        message: '精灵名称、序号和资质为必填项'
      }
    }
    
    const existing = await db.collection('pokemons').where({
      number: _.or([trimmedNumber, parseInt(trimmedNumber)]),
      name: trimmedName
    }).get()
    
    if (existing.data.length > 0) {
      return {
        success: false,
        message: '该精灵已存在'
      }
    }
    
    const result = await db.collection('pokemons').add({
        data: {
          name: trimmedName,
          number: trimmedNumber,
          quality: quality,
          type: type || '',
          subType: subType || '',
          location: location || '',
          characteristics: characteristics || '',
          skills: skills || [],
          imageUrls: imageUrls || [],
          shinyImageUrls: shinyImageUrls || [],
          imageUrl: imageUrls && imageUrls.length > 0 ? imageUrls[0] : '',
          totalStats: totalStats || 0,
          life: life || 0,
          attack: attack || 0,
          spattack: spattack || 0,
          defense: defense || 0,
          spdefense: spdefense || 0,
          speed: speed || 0,
          personality: personality || '',
          ivRecommendation: ivRecommendation || '',
          evolutionMethod: evolutionMethod || '',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      })
    
    return {
      success: true,
      message: '精灵添加成功',
      data: result
    }
  } catch (error) {
    console.error('添加精灵失败:', error)
    return {
      success: false,
      message: '添加精灵失败'
    }
  }
}