// kubejs/server_scripts/wardrobe_cmd.js
// Armourer's Workshop 일반 플레이어 옷장 GUI를 명령어(/외형, /옷장)로 열어주는 스크립트
// FancyMenu '외형' 버튼과 연동됩니다. (OP 권한 불필요)

const MenuManager = Java.loadClass('moe.plushie.armourers_workshop.init.platform.MenuManager');
const ModMenuTypes = Java.loadClass('moe.plushie.armourers_workshop.init.ModMenuTypes');
const SkinWardrobe = Java.loadClass('moe.plushie.armourers_workshop.core.capability.SkinWardrobe');

function openPlayerWardrobe(ctx) {
  const player = ctx.source.player;
  if (!player) return 0;

  const wardrobe = SkinWardrobe.of(player);
  if (wardrobe && wardrobe.isEditable(player)) {
    MenuManager.openMenu(ModMenuTypes.WARDROBE, player, wardrobe);
    return 1;
  } else {
    player.tell(Text.red('[외형] 옷장을 열 수 없는 상태입니다.'));
    return 0;
  }
}

ServerEvents.commandRegistry(event => {
  const { commands: Commands } = event;
  event.register(Commands.literal('외형').executes(openPlayerWardrobe));
  event.register(Commands.literal('옷장').executes(openPlayerWardrobe));
});
