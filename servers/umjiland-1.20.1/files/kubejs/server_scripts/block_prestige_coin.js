// kubejs/server_scripts/block_prestige_coin.js
// LC Money 모드의 자동 5시간 보상 아이템(Prestige Coin / 포르투갈어 만료 문구)을 깔끔하게 제거합니다.
PlayerEvents.inventoryChanged('lc_money:prestige_coin', event => {
    const player = event.player
    if (!player) return
    event.server.scheduleInTicks(1, () => {
        player.inventory.clear('lc_money:prestige_coin')
    })
})

PlayerEvents.loggedIn(event => {
    const player = event.player
    if (!player) return
    event.server.scheduleInTicks(20, () => {
        player.inventory.clear('lc_money:prestige_coin')
    })
})
