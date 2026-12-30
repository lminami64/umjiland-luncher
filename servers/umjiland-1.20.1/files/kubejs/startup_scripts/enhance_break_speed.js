// =========================================================
// [ enhance_break_speed.js ] 강화 도구 실제 채광 속도 증가
// 위치: kubejs/startup_scripts/enhance_break_speed.js
// 주의: 서버와 클라이언트(CurseForge) 양쪽 kubejs/startup_scripts/에 넣어야
//       채굴 균열 애니메이션과 실제 파괴 속도가 100% 자연스럽게 동기화됩니다.
//       (성급함 포션 버프 없이 순수 채광 속도 수치만 NBT 기반으로 배율 적용)
// =========================================================

ForgeEvents.onEvent('net.minecraftforge.event.entity.player.PlayerEvent$BreakSpeed', event => {
  try {
    let player = event.getEntity()
    if (!player) return
    let stack = player.getMainHandItem()
    if (!stack || stack.isEmpty()) return

    let tag = stack.getTag()
    if (!tag || !tag.contains('EnhanceLevel')) return

    let lvl = tag.getInt('EnhanceLevel')
    if (lvl <= 0) return

    let mult = 1.0
    if (tag.contains('EnhanceMiningMult')) {
      mult = tag.getDouble('EnhanceMiningMult')
    } else {
      mult = 1.0 + (lvl * 0.12)
    }

    if (mult > 1.0) {
      let curSpeed = event.getNewSpeed()
      if (curSpeed > 0) {
        event.setNewSpeed(curSpeed * mult)
      }
    }
  } catch (e) {
    // 채광 이벤트 보호 (오류 시 바닐라 속도 유지)
  }
})
