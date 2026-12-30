// 파일 경로: kubejs/server_scripts/ban_casino_chips.js
// 엄지랜드 카지노 공식 칩 경제 보호: 포커 칩 5종 기본 조합법(철+염료) 차단

ServerEvents.recipes(event => {
  const bannedChips = [
    'playingcards:poker_chip_white',
    'playingcards:poker_chip_red',
    'playingcards:poker_chip_blue',
    'playingcards:poker_chip_green',
    'playingcards:poker_chip_black'
  ]

  bannedChips.forEach(itemId => {
    event.remove({ output: itemId })
  })
})
