const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

const EN_TO_CN_TYPE_MAP = {
  'normal': '普通',
  'fire': '火',
  'water': '水',
  'electric': '电',
  'grass': '草',
  'ice': '冰',
  'fighting': '武',
  'poison': '毒',
  'ground': '地',
  'flying': '翼',
  'psychic': '幻',
  'bug': '虫',
  'rock': '岩石',
  'ghost': '幽',
  'dragon': '龙',
  'dark': '恶',
  'steel': '机械',
  'fairy': '萌',
  'light': '光',
  'leader': '首领'
}

exports.main = async (event, context) => {
  try {
    const { type, keyword, name, page = 1, pageSize = 30, skipUnique = false } = event
    const _ = db.command
    
    let query = db.collection('pokemons').field({
      _id: true,
      number: true,
      name: true,
      type: true,
      subType: true,
      imageUrl: true,
      imageUrls: true,
      quality: true
    }).orderBy('number', 'asc')
    
    if (name) {
      query = query.where({ name: name })
    } else {
      if (type) {
        const chineseType = EN_TO_CN_TYPE_MAP[type] || type
        query = query.where(
          _.or([
            { type: chineseType },
            { subType: chineseType }
          ])
        )
      }
      
      if (keyword) {
        const keywordStr = keyword.toString()
        const keywordNum = parseInt(keywordStr)
        
        if (!isNaN(keywordNum)) {
          query = query.where(
            _.or([
              { name: db.RegExp({ regexp: keywordStr, options: 'i' }) },
              { number: keywordNum },
              { number: keywordStr }
            ])
          )
        } else {
          query = query.where({ name: db.RegExp({ regexp: keywordStr, options: 'i' }) })
        }
      }
    }
    
    if (skipUnique) {
      const countResult = await db.collection('pokemons').count()
      const total = countResult.total
      const skip = (page - 1) * pageSize
      
      const BATCH_SIZE = 20
      const pageResults = []
      let currentSkip = skip
      let remaining = pageSize
      let maxIterations = 10
      
      while (remaining > 0 && maxIterations > 0) {
        const fetchSize = Math.min(remaining, BATCH_SIZE)
        const result = await query.skip(currentSkip).limit(fetchSize).get()
        if (result.data.length === 0) {
          break
        }
        pageResults.push(...result.data)
        remaining -= result.data.length
        currentSkip += result.data.length
        maxIterations--
      }
      
      return {
        success: true,
        message: `获取精灵列表成功，共${total}个`,
        data: {
          list: pageResults,
          total: total,
          page: page,
          pageSize: pageSize
        }
      }
    } else {
      const BATCH_SIZE = 20
      const allResults = []
      let skip = 0
      let maxIterations = 100
      
      while (maxIterations > 0) {
        const result = await query.skip(skip).limit(BATCH_SIZE).get()
        if (result.data.length === 0) {
          break
        }
        allResults.push(...result.data)
        if (result.data.length < BATCH_SIZE) {
          break
        }
        skip += BATCH_SIZE
        maxIterations--
      }
      
      const uniqueMap = new Map()
      for (const pokemon of allResults) {
        if (!pokemon.number || !pokemon.name) continue
        const key = `${String(pokemon.number).trim()}_${String(pokemon.name).trim()}`
        if (!uniqueMap.has(key)) {
          uniqueMap.set(key, pokemon)
        }
      }
      
      const uniqueList = Array.from(uniqueMap.values())
      
      uniqueList.sort((a, b) => {
        const numA = parseInt(String(a.number).trim())
        const numB = parseInt(String(b.number).trim())
        if (!isNaN(numA) && !isNaN(numB)) {
          return numA - numB
        }
        return String(a.number).trim().localeCompare(String(b.number).trim())
      })
      
      const total = uniqueList.length
      
      const startIndex = (page - 1) * pageSize
      const paginatedList = uniqueList.slice(startIndex, startIndex + pageSize)
      
      return {
        success: true,
        message: `获取精灵列表成功，共${total}个`,
        data: {
          list: paginatedList,
          total: total,
          page: page,
          pageSize: pageSize
        }
      }
    }
  } catch (error) {
    console.error('获取精灵列表失败:', error)
    return {
      success: false,
      message: '获取精灵列表失败'
    }
  }
}