// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

exports.main = async (event, context) => {
  try {
    const { pokemons } = event
    
    if (!pokemons || !Array.isArray(pokemons)) {
      return {
        success: false,
        message: '精灵数据格式错误'
      }
    }
    
    console.log('开始导入精灵，数量:', pokemons.length)
    
    const uniquePokemonsMap = new Map()
    for (const pokemon of pokemons) {
      const key = `${String(pokemon.number).trim()}_${String(pokemon.name).trim()}`
      uniquePokemonsMap.set(key, pokemon)
    }
    const uniquePokemons = Array.from(uniquePokemonsMap.values())
    console.log('去重后精灵数量:', uniquePokemons.length)
    
    if (uniquePokemons.length === 0) {
      return {
        success: false,
        message: '没有有效数据'
      }
    }
    
    const numbers = uniquePokemons.map(p => p.number.toString())
    const numberInts = numbers.map(n => parseInt(n)).filter(n => !isNaN(n))
    
    const allNumbers = [...new Set([...numbers, ...numberInts])]
    
    let existingPokemons = { data: [] }
    try {
      existingPokemons = await db.collection('pokemons').where({
        number: _.in(allNumbers)
      }).field({ number: true, name: true, _id: true }).get()
    } catch (e) {
      console.log('查询现有数据失败:', e.message)
    }
    
    const existingMap = new Map()
    existingPokemons.data.forEach(pokemon => {
      const key = `${String(pokemon.number).trim()}_${String(pokemon.name).trim()}`
      existingMap.set(key, pokemon._id)
    })
    
    console.log('现有精灵数量:', existingMap.size)
    
    const updateList = []
    const addList = []
    
    for (const pokemon of uniquePokemons) {
      const key = `${String(pokemon.number).trim()}_${String(pokemon.name).trim()}`
      const data = {
        name: pokemon.name,
        number: pokemon.number,
        quality: pokemon.quality,
        type: pokemon.type,
        subType: pokemon.subType,
        isShiny: pokemon.isShiny || false,
        characteristics: pokemon.characteristics || '',
        life: parseInt(pokemon.life) || 0,
        attack: parseInt(pokemon.attack) || 0,
        spattack: parseInt(pokemon.spattack) || 0,
        defense: parseInt(pokemon.defense) || 0,
        spdefense: parseInt(pokemon.spdefense) || 0,
        speed: parseInt(pokemon.speed) || 0,
        totalStats: parseInt(pokemon.totalStats) || parseInt(pokemon.quality) || 0,
        updatedAt: new Date()
      }
      
      if (existingMap.has(key)) {
        updateList.push({
          id: existingMap.get(key),
          data: data
        })
      } else {
        addList.push({
          data: {
            ...data,
            location: '',
            skills: [],
            createdAt: new Date()
          }
        })
      }
    }
    
    console.log('更新数量:', updateList.length, '新增数量:', addList.length)
    
    let successCount = 0
    let failCount = 0
    let failMessages = []
    
    for (let i = 0; i < updateList.length; i++) {
      try {
        await db.collection('pokemons').doc(updateList[i].id).update({
          data: updateList[i].data
        })
        successCount++
      } catch (e) {
        failCount++
        failMessages.push(`更新 ${updateList[i].data.name} 失败: ${e.message}`)
      }
    }
    
    for (let i = 0; i < addList.length; i++) {
      try {
        await db.collection('pokemons').add({
          data: addList[i].data
        })
        successCount++
      } catch (e) {
        failCount++
        failMessages.push(`新增 ${addList[i].data.name} 失败: ${e.message}`)
      }
    }
    
    console.log('导入完成，成功:', successCount, '失败:', failCount)
    
    return {
      success: failCount === 0 || successCount > 0,
      message: `导入完成，成功 ${successCount} 个，失败 ${failCount} 个`,
      data: {
        successCount,
        failCount,
        failMessages
      }
    }
  } catch (error) {
    console.error('导入精灵失败:', error)
    return {
      success: false,
      message: '导入精灵失败: ' + error.message
    }
  }
}
