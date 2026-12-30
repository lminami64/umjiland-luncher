// kubejs/server_scripts/protect_blackjack.js
// 게임 중인 블랙잭 실물 카드·칩·덱 우클릭 회수/파괴 즉시 차단 (/kubejs reload server_scripts 로 즉시 적용)

ItemEvents.entityInteracted(event => {
  const target = event.target
  if (!target) return
  if (target.tags && target.tags.contains('bj_protected')) {
    event.cancel()
  }
})
