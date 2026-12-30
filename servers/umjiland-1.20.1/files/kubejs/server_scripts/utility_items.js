// =========================================================
// [ utility_items.js ] 사망 위치 기록 · 복귀권 차징 연출 · 원격 엔더상자 영구 해금 · 내 마을 설정권 (v5)
// 위치: kubejs/server_scripts/utility_items.js
// =========================================================

const SimpleMenuProvider = Java.loadClass('net.minecraft.world.SimpleMenuProvider')
const ChestMenu = Java.loadClass('net.minecraft.world.inventory.ChestMenu')

// 1. 플레이어 사망 시 차원 + 좌표 영구 기록 (리스폰·재접속에도 유지)
EntityEvents.death('minecraft:player', event => {
    const player = event.entity
    if (!player || !player.isPlayer()) return
    const server = event.server
    if (!server) return

    let dim = String(player.level.dimension)
    if (dim.includes('/')) {
        dim = dim.split('/').pop().replace(']', '').trim()
    }
    const x = player.x
    const y = player.y
    const z = player.z

    const key = 'deathLoc_' + String(player.uuid)
    const tag = {
        dim: dim,
        x: x,
        y: y,
        z: z
    }
    server.persistentData.put(key, tag)
    player.tell(Text.of(`§7[복귀권] 사망 위치가 기록되었습니다. §8(${Math.floor(x)}, ${Math.floor(y)}, ${Math.floor(z)})`))

    console.info(`[DeathReturn] Saved death loc for ${player.username}: dim=${dim} (${x.toFixed(1)}, ${y.toFixed(1)}, ${z.toFixed(1)})`)
    if (player.hasPermissions(2)) {
        player.tell(Text.of(`§8[복귀권 디버그] 저장 완료: dim=${dim}, pos=(${x.toFixed(1)}, ${y.toFixed(1)}, ${z.toFixed(1)})`))
    }
})

// 2. 사망 위치 복귀권 꾹 누르는 동안 실시간 피드백 (시점 줌 + 액션바 게이지 + 파티클 + 사운드)
PlayerEvents.tick(event => {
    const player = event.player
    if (!player) return
    if (!player.isUsingItem()) return

    const using = player.getUseItem()
    if (!using || using.isEmpty() || String(using.id) !== 'kubejs:death_return_ticket') return

    const total = 40
    const rem = player.getUseItemRemainingTicks()
    const elapsed = total - rem

    if (elapsed <= 1) {
        const key = 'deathLoc_' + String(player.uuid)
        if (!event.server.persistentData.contains(key)) {
            player.stopUsingItem()
            player.tell(Text.of('§c[복귀권] 기록된 최근 사망 위치가 없습니다.'))
            player.playSound('minecraft:entity.villager.no', 0.25, 1.0)
            return
        }
    }

    if (elapsed % 2 === 0) {
        const pct = Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)))
        const filled = Math.min(10, Math.floor(pct / 10))
        const empty = 10 - filled
        const bar = '§e' + '■'.repeat(filled) + '§8' + '□'.repeat(empty)
        player.setStatusMessage(Text.of(`§c[복귀권 시전 중] ${bar} §f${pct}%`))

        player.potionEffects.add('minecraft:slowness', 6, 0, false, false)
    }

    if (elapsed > 0 && elapsed % 8 === 0) {
        const pitch = 0.85 + (elapsed / total) * 0.75
        player.playSound('minecraft:block.amethyst_block.chime', 0.18, pitch)
        event.server.runCommandSilent(`execute at ${player.username} run particle minecraft:portal ~ ~1 ~ 0.35 0.5 0.35 0.15 8 normal`)
    }
})

// 3. 원격 엔더상자 해금권 우클릭 -> 영구 해금
ItemEvents.rightClicked('kubejs:remote_ender_chest', event => {
    const player = event.player
    if (!player) return
    const server = event.server
    if (!server) return
    const item = event.item
    if (!item || item.empty) return

    player.addItemCooldown(item.id, 20)
    const key = 'enderUnlock_' + String(player.uuid)
    const sdata = server.persistentData

    if (sdata.getBoolean(key)) {
        player.tell(Text.of('§d[엔더상자] §e이미 영구 해금되어 있습니다! §7메인메뉴의 [엔더상자] 버튼을 눌러 열어보세요.'))
        player.playSound('minecraft:entity.villager.no', 0.3, 1.0)
        event.cancel()
        return
    }

    sdata.putBoolean(key, true)
    if (!player.isCreative()) {
        item.shrink(1)
    }
    player.playSound('minecraft:ui.toast.challenge_complete', 0.6, 1.1)
    server.runCommandSilent(`execute at ${player.username} run particle minecraft:portal ~ ~1 ~ 0.6 0.8 0.6 0.3 40 normal`)
    player.tell(Text.of('§d[엔더상자] §a원격 엔더상자가 영구 해금되었습니다! §f이제 메인메뉴의 §d[엔더상자] §f버튼으로 언제든 열 수 있습니다.'))
    player.setStatusMessage(Text.of('§d[엔더상자] §a영구 해금 완료!'))
    event.cancel()
})

// 4. 내 마을 설정권 우클릭 -> 현재 위치를 내 마을 좌표로 저장 (Skript 연동)
ItemEvents.rightClicked('kubejs:home_set_ticket', event => {
    const player = event.player
    if (!player) return
    const server = event.server
    if (!server) return
    const item = event.item
    if (!item || item.empty) return

    player.addItemCooldown(item.id, 20)

    let dim = String(player.level.dimension)
    if (dim.includes('/')) {
        dim = dim.split('/').pop().replace(']', '').trim()
    }
    if (dim !== 'minecraft:overworld' && dim !== 'overworld') {
        player.tell(Text.of('§c[내 마을] 오버월드(야생)에서만 내 마을 좌표를 등록할 수 있습니다.'))
        player.playSound('minecraft:entity.villager.no', 0.3, 1.0)
        event.cancel()
        return
    }
    if (player.y < 50) {
        player.tell(Text.of('§c[내 마을] 지하(Y 50 미만)에서는 내 마을을 설정할 수 없습니다. 지상으로 올라와 사용하세요.'))
        player.playSound('minecraft:entity.villager.no', 0.3, 1.0)
        event.cancel()
        return
    }

    if (!player.isCreative()) {
        item.shrink(1)
    }
    server.runCommandSilent(`메뉴내마을내부저장 ${player.username}`)
    event.cancel()
})

// 5. /엔더상자 명령어 (FancyMenu 엔더상자 버튼 연동) & 관리자용 /엔더해금
ServerEvents.commandRegistry(event => {
    const { commands: Commands, arguments: Arguments } = event

    event.register(
        Commands.literal('엔더상자').executes(ctx => {
            const player = ctx.source.player
            if (!player) return 0
            const server = ctx.source.server
            const key = 'enderUnlock_' + String(player.uuid)

            if (!server.persistentData.getBoolean(key)) {
                player.tell(Text.of('§d[엔더상자] §c아직 해금되지 않았습니다! §f[원격 엔더상자 해금권]을 우클릭해 영구 해금해 주세요.'))
                player.playSound('minecraft:entity.villager.no', 0.3, 1.0)
                return 0
            }

            player.openMenu(new SimpleMenuProvider(
                (id, inv, p) => ChestMenu.threeRows(id, inv, p.getEnderChestInventory()),
                Text.of('§5원격 엔더상자')
            ))
            player.playSound('minecraft:block.ender_chest.open', 0.28, 1.15)
            return 1
        })
    )

    event.register(
        Commands.literal('엔더해금')
            .requires(src => src.hasPermission(2))
            .then(Commands.argument('target', Arguments.PLAYER.create(event)).executes(ctx => {
                const target = Arguments.PLAYER.getResult(ctx, 'target')
                const server = ctx.source.server
                const key = 'enderUnlock_' + String(target.uuid)
                server.persistentData.putBoolean(key, true)
                target.tell(Text.of('§d[엔더상자] §a관리자에 의해 원격 엔더상자가 영구 해금되었습니다!'))
                ctx.source.sendSuccess(Text.of(`§a[엔더해금] ${target.username} 님의 원격 엔더상자를 해금했습니다.`), false)
                return 1
            }))
    )
})
