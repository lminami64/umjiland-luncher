// =========================================================
// [ custom_items.js ] 서버 전용 커스텀 유틸리티 아이템 6종 등록 (v7 - 랜덤 배낭 뽑기권 & 건물 등록권 증서 통합)
// 위치: kubejs/startup_scripts/custom_items.js (서버 & 클라이언트 동일 적용)
// =========================================================

StartupEvents.registry('item', event => {
    // 1. 배낭 업그레이드권
    event.create('backpack_upgrade_ticket', 'basic')
        .displayName('§6§l배낭 업그레이드권')
        .tooltip('§72×2 제작창에서 배낭과 조합해 §e다음 등급으로 승급')
        .tooltip('§8구리1 · 철1 · 금2 · 다이아2 · 네더3 (내용물 보존)')
        .maxStackSize(64)
        .rarity('rare')

    // 2. 원격 엔더상자 해금권 (우클릭 시 메뉴 엔더상자 영구 해금)
    event.create('remote_ender_chest', 'basic')
        .displayName('§d§l원격 엔더상자 해금권')
        .tooltip('§7우클릭 시 메뉴 §d[엔더상자] §e영구 해금')
        .maxStackSize(16)
        .rarity('epic')

    // 4. 내 마을 설정권 (우클릭 시 현재 위치를 내 마을 좌표로 등록)
    event.create('home_set_ticket', 'basic')
        .displayName('§a§l내 마을 설정권')
        .tooltip('§7우클릭 시 현재 위치를 §a[내 마을]§7로 설정 §8(지상 Y50+)')
        .maxStackSize(16)
        .rarity('rare')

    // 5. 건물 등록권 (좌클릭 Pos1 / 우클릭 Pos2 지정 후 채팅으로 건물 등록)
    event.create('building_register_ticket', 'basic')
        .displayName('§6§l[건물 등록권]')
        .tooltip('§e[좌/우클릭] §7모서리 지정 후 채팅에 §a건물 이름 §7입력')
        .tooltip('§8구역 보호 · 몹 차단 · 첫 등록 시 내 마을 자동 설정')
        .maxStackSize(16)
        .rarity('rare')

    // 6. 랜덤 색상 배낭 뽑기권 (우클릭 시 본체·테두리 랜덤 RGB 기본 배낭 1개 지급)
    event.create('random_backpack_ticket', 'basic')
        .displayName('§6§l[랜덤 색상 배낭 뽑기권]')
        .tooltip('§7우클릭 시 랜덤 색상 §e기본 배낭 §71개 획득')
        .tooltip('§8최대 2개 소지 (3개부터 이동 불가)')
        .maxStackSize(16)
        .rarity('rare')

    // 3. 사망 위치 복귀권 (우클릭 2초 꾹 눌러 복귀)
    event.create('death_return_ticket', 'basic')
        .displayName('§c§l사망 위치 복귀권')
        .tooltip('§7우클릭 §e2초 §7유지 시 직전 사망 위치로 복귀')
        .tooltip('§8전 차원 지원 · 손을 떼면 취소')
        .maxStackSize(16)
        .rarity('rare')
        .useAnimation('bow')
        .useDuration(itemstack => 40)
        .use((level, player, hand) => true)
        .releaseUsing((itemstack, level, entity, tick) => {
            if (level.isClientSide()) return
            if (entity && entity.isPlayer()) {
                entity.setStatusMessage(Text.of('§7[복귀권] 시전이 취소되었습니다.'))
            }
        })
        .finishUsing((itemstack, level, entity) => {
            if (level.isClientSide()) return itemstack
            if (!entity || !entity.isPlayer()) return itemstack

            const server = entity.server
            if (!server) return itemstack
            const isOp = entity.hasPermissions(2)

            const key = 'deathLoc_' + String(entity.uuid)
            const sdata = server.persistentData
            if (!sdata.contains(key)) {
                entity.tell(Text.of('§c[복귀권] 기록된 최근 사망 위치가 없습니다.'))
                entity.playSound('minecraft:entity.villager.no', 0.25, 1.0)
                return itemstack
            }

            const tag = sdata.getCompound(key)
            let cleanDim = String(tag.getString('dim'))
            if (cleanDim.includes('/')) {
                cleanDim = cleanDim.split('/').pop().replace(']', '').trim()
            }
            const x = Number(tag.getDouble('x'))
            const y = Number(tag.getDouble('y'))
            const z = Number(tag.getDouble('z'))

            if (!cleanDim || cleanDim.length == 0 || isNaN(x) || isNaN(y) || isNaN(z)) {
                entity.tell(Text.of('§c[복귀권] 기록된 사망 위치 정보가 올바르지 않습니다.'))
                if (isOp) {
                    entity.tell(Text.of(`§8[복귀권 디버그] 잘못된 데이터: dim=${cleanDim}, x=${x}, y=${y}, z=${z}`))
                }
                return itemstack
            }

            const pname = entity.username
            let tpOk = false
            let tpMethod = ''
            let lastErr = ''

            // 1차: 서버의 실제 ServerLevel 객체를 찾아 네이티브 teleportTo 실행 (Arclight 차원 이동 최우선)
            try {
                let targetLevel = null
                const allLevels = server.getAllLevels()
                for (let lvl of allLevels) {
                    let lid = String(lvl.dimension)
                    if (lid.includes('/')) {
                        lid = lid.split('/').pop().replace(']', '').trim()
                    }
                    if (lid === cleanDim) {
                        targetLevel = lvl
                        break
                    }
                }

                if (targetLevel != null) {
                    entity.teleportTo(targetLevel, x, y, z, entity.yRot, entity.xRot)
                    tpOk = true
                    tpMethod = 'ServerLevel.teleportTo'
                } else {
                    lastErr = `ServerLevel 미발견(${cleanDim})`
                }
            } catch (err1) {
                lastErr = String(err1)
            }

            // 2차 폴백: 바닐라 execute + minecraft:tp (주의: execute에는 minecraft: 접두사를 붙이면 안 됨)
            if (!tpOk) {
                try {
                    const cmd = `execute in ${cleanDim} run minecraft:tp ${pname} ${x.toFixed(2)} ${y.toFixed(2)} ${z.toFixed(2)}`
                    const res = server.runCommandSilent(cmd)
                    tpOk = (res > 0)
                    tpMethod = `execute+minecraft:tp (code=${res})`
                    if (!tpOk) {
                        lastErr += ` | cmd 실패: ${cmd}`
                    }
                } catch (err2) {
                    lastErr += ` | cmd 예외: ${err2}`
                }
            }

            // 3차 폴백: 같은 차원일 경우 좌표 직접 이동
            if (!tpOk) {
                try {
                    entity.teleportTo(x, y, z)
                    tpOk = true
                    tpMethod = 'sameDim.teleportTo(x,y,z)'
                } catch (err3) {
                    lastErr += ` | sameDim 예외: ${err3}`
                }
            }

            console.info(`[DeathReturn] player=${pname} dim=${cleanDim} pos=(${x.toFixed(1)},${y.toFixed(1)},${z.toFixed(1)}) ok=${tpOk} method=${tpMethod} err=${lastErr}`)
            if (isOp) {
                entity.tell(Text.of(`§8[복귀권 디버그] dim=${cleanDim} (${x.toFixed(1)}, ${y.toFixed(1)}, ${z.toFixed(1)}) | ok=${tpOk} | ${tpMethod}${lastErr ? ' | err=' + lastErr : ''}`))
            }

            if (!tpOk) {
                entity.tell(Text.of('§c[복귀권] 이동에 실패했습니다. 티켓은 소모되지 않았습니다.'))
                entity.playSound('minecraft:entity.villager.no', 0.25, 1.0)
                return itemstack
            }

            // 복귀 직후 용암·몬스터 즉사 방지용 짧은 보호 버프 (3초 저항 + 5초 화염저항)
            server.runCommandSilent(`effect give ${pname} minecraft:resistance 3 2 true`)
            server.runCommandSilent(`effect give ${pname} minecraft:fire_resistance 5 0 true`)
            server.runCommandSilent(`execute at ${pname} run particle minecraft:portal ~ ~1 ~ 0.6 0.8 0.6 0.4 45 normal`)

            entity.playSound('minecraft:entity.enderman.teleport', 0.3, 1.2)
            entity.playSound('minecraft:block.amethyst_block.chime', 0.3, 1.4)
            entity.setStatusMessage(Text.of('§a[복귀권] 사망 위치로 복귀 완료!'))
            entity.tell(Text.of(`§a[복귀권] §f최근 사망 위치(§e${Math.floor(x)}, ${Math.floor(y)}, ${Math.floor(z)}§f)로 복귀했습니다!`))

            if (!entity.isCreative()) {
                itemstack.shrink(1)
            }
            return itemstack
        })
})
