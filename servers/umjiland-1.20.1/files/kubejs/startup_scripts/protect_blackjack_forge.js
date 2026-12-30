// kubejs/startup_scripts/protect_blackjack_forge.js
// Forge 이벤트 버스 최상단에서 블랙잭 실물 카드·칩·덱의 우클릭(회수) 및 좌클릭(뒤집기/부수기) 완전 차단
// (서버 재시작 시 적용)

ForgeEvents.onEvent('net.minecraftforge.event.entity.player.PlayerInteractEvent$EntityInteractSpecific', event => {
  const target = event.getTarget()
  if (target && target.getTags().contains('bj_protected')) {
    event.setCanceled(true)
  }
})

ForgeEvents.onEvent('net.minecraftforge.event.entity.player.PlayerInteractEvent$EntityInteract', event => {
  const target = event.getTarget()
  if (target && target.getTags().contains('bj_protected')) {
    event.setCanceled(true)
  }
})

ForgeEvents.onEvent('net.minecraftforge.event.entity.player.AttackEntityEvent', event => {
  const target = event.getTarget()
  if (target && target.getTags().contains('bj_protected')) {
    event.setCanceled(true)
  }
})
