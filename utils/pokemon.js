export const TYPE_MAP = {
  '普通': 'normal',
  '火': 'fire',
  '水': 'water',
  '电': 'electric',
  '草': 'grass',
  '冰': 'ice',
  '格斗': 'fighting',
  '武': 'fighting',
  '毒': 'poison',
  '地面': 'ground',
  '地': 'ground',
  '飞行': 'flying',
  '翼': 'flying',
  '超能': 'psychic',
  '幻': 'psychic',
  '虫': 'bug',
  '岩石': 'rock',
  '幽灵': 'ghost',
  '幽': 'ghost',
  '龙': 'dragon',
  '恶': 'dark',
  '钢': 'steel',
  '机械': 'steel',
  '妖精': 'fairy',
  '萌': 'fairy',
  '光': 'light',
  '首领': 'leader'
}

export const TYPE_TO_NAME_MAP = {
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

export const PROPERTIES = [
  { name: '普通', icon: '' },
  { name: '草', icon: '' },
  { name: '火', icon: '' },
  { name: '水', icon: '' },
  { name: '光', icon: '' },
  { name: '地', icon: '' },
  { name: '冰', icon: '' },
  { name: '龙', icon: '' },
  { name: '电', icon: '' },
  { name: '毒', icon: '' },
  { name: '虫', icon: '' },
  { name: '武', icon: '' },
  { name: '翼', icon: '' },
  { name: '萌', icon: '' },
  { name: '幽', icon: '' },
  { name: '恶', icon: '' },
  { name: '机械', icon: '' },
  { name: '幻', icon: '' },
  { name: '首领', icon: '' }
]

export async function batchConvertCloudUrls(urls) {
  const cloudUrls = urls.filter(url => url && url.startsWith('cloud://'))
  
  if (cloudUrls.length === 0) return urls
  
  try {
    const res = await wx.cloud.getTempFileURL({ fileList: cloudUrls })
    
    if (res.fileList) {
      const tempUrlMap = {}
      res.fileList.forEach(item => {
        if (item.tempFileURL) {
          tempUrlMap[item.fileID] = item.tempFileURL
        }
      })
      
      return urls.map(url => {
        if (url && url.startsWith('cloud://') && tempUrlMap[url]) {
          return tempUrlMap[url]
        }
        return url
      })
    }
  } catch (e) {
    console.error('批量转换云存储URL失败:', e)
  }
  
  return urls
}

export function loadPropertyIcons(callback) {
  wx.cloud.callFunction({
    name: 'getPropertyIcons',
    success: (res) => {
      if (res.result.success) {
        callback && callback(res.result.data)
      } else {
        callback && callback([])
      }
    },
    fail: (err) => {
      console.error('加载属性图标失败', err)
      callback && callback([])
    }
  })
}