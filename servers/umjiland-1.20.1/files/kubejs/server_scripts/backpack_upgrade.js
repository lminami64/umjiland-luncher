// =========================================================
// [ backpack_upgrade.js ] 배낭 업그레이드권 2×2 인벤토리 조합 승급
// 위치: kubejs/server_scripts/backpack_upgrade.js
// 기능:
//   - 기존 배낭 조합법은 block_recipes.js로 계속 차단 유지
//   - 인벤토리(2×2) 제작창에 [배낭 + 업그레이드권]을 올리면 다음 단계로 승급
//   - 배낭 내부 아이템(contentsUuid)·색상·모듈 NBT 100% 보존 + 슬롯 자동 확장
// =========================================================

ServerEvents.recipes(event => {
    const upgrades = [
        { from: 'sophisticatedbackpacks:backpack',          to: 'sophisticatedbackpacks:copper_backpack',    tickets: 1 },
        { from: 'sophisticatedbackpacks:copper_backpack',   to: 'sophisticatedbackpacks:iron_backpack',      tickets: 1 },
        { from: 'sophisticatedbackpacks:iron_backpack',     to: 'sophisticatedbackpacks:gold_backpack',      tickets: 2 },
        { from: 'sophisticatedbackpacks:gold_backpack',     to: 'sophisticatedbackpacks:diamond_backpack',   tickets: 2 },
        { from: 'sophisticatedbackpacks:diamond_backpack',  to: 'sophisticatedbackpacks:netherite_backpack', tickets: 3 },
    ]

    upgrades.forEach(u => {
        const ingredients = [u.from]
        for (let i = 0; i < u.tickets; i++) {
            ingredients.push('kubejs:backpack_upgrade_ticket')
        }

        event.shapeless(u.to, ingredients).modifyResult((grid, result) => {
            const oldBp = grid.find(u.from)
            if (oldBp && oldBp.nbt) {
                const copied = oldBp.nbt.copy()
                // 이전 티어의 슬롯 크기 캐시만 제거 → 새 티어 칸 수로 자동 확장되면서 contentsUuid(내용물) 100% 유지
                copied.remove('inventorySlots')
                copied.remove('upgradeSlots')
                return result.withNBT(copied)
            }
            return result
        }).id(`kubejs:upgrade_${u.to.split(':')[1]}`)
    })
})
