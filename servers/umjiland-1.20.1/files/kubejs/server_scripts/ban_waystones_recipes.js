// kubejs/server_scripts/ban_waystones_recipes.js
// 웨이브스톤 모드 전 아이템 조합 차단 (마을 NPC 상점 구매 전용화)
ServerEvents.recipes(event => {
    event.remove({ mod: 'waystones' })
})
