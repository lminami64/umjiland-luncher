// 파일 경로: kubejs/server_scripts/block_recipes.js
// 바닐라 기본 제작(작업대, 화로, 일반 침대 등)은 모두 정상 유지됩니다.

ServerEvents.recipes(event => {
  // 1. 인챈트 테이블 제작 차단
  event.remove({ output: 'minecraft:enchanting_table' })

  // 2. 가구 및 인테리어 모드 조합법 차단
  // ※ fairylights(페어리라이트)는 상점에서 전구·깃발·줄 부품을 구매한 뒤
  //    조합대에서 전구줄/가랜드로 조립할 수 있도록 조합을 허용합니다.
  const bannedFurnitureMods = [
    'another_furniture',
    'handcrafted',
    'fantasyfurniture',
    'refurbished_furniture'
  ]

  bannedFurnitureMods.forEach(modId => {
    event.remove({ mod: modId })
  })

  // (선택) 건축 자재 모드(Macaw's 시리즈)도 상점 전용으로 막으려면 아래 주석(//)을 해제하세요.
  // ['mcwbridges', 'mcwdoors', 'mcwstairs', 'mcwwindows'].forEach(modId => {
  //   event.remove({ mod: modId })
  // })

  // 3. 배낭 모드 조합법 차단 (업그레이드 포함 전체 차단)
  event.remove({ mod: 'sophisticatedbackpacks' })
})
