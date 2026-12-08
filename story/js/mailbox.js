// A 3D curbside mailbox built from CSS faces. The door drops open and the flag swings.
// Geometry in px before scaling: body 120 wide, walls 90 tall, half-round roof (radius 60), 210 deep.
const WB = 120, HW = 90, R = 60, D = 210, ROOF = 12;

export function buildMailbox() {
  const wrap = document.createElement('button');
  wrap.type = 'button';
  wrap.className = 'mb-wrap';
  const seg = 2 * R * Math.sin(Math.PI / 2 / ROOF) + 1;
  let roof = '';
  for (let i = 0; i < ROOF; i++) {
    const a = -90 + (i + 0.5) * (180 / ROOF);
    const shade = 0.82 + 0.18 * Math.cos(((a + 35) * Math.PI) / 180);
    roof += `<i class="mb-face mb-roof" style="width:${seg}px;height:${D}px;margin:${-D / 2}px 0 0 ${-seg / 2}px;transform:rotateZ(${a}deg) translateY(${-R}px) rotateX(90deg);filter:brightness(${shade.toFixed(2)})"></i>`;
  }
  const arch = `width:${WB}px;height:${HW + R}px;margin:${-R}px 0 0 ${-WB / 2}px;border-radius:${R}px ${R}px 0 0 / ${R}px ${R}px 0 0`;
  wrap.innerHTML = `
    <span class="mb-scene"><span class="mb">
      <i class="mb-face mb-post" style="width:22px;height:150px;margin:${HW}px 0 0 -11px"></i>
      <i class="mb-face mb-back" style="${arch};transform:translateZ(${-D / 2}px)"></i>
      <i class="mb-face mb-wall mb-left" style="width:${D}px;height:${HW}px;margin:0 0 0 ${-D / 2}px;transform:translateX(${-WB / 2}px) rotateY(90deg)"></i>
      <i class="mb-face mb-wall mb-right" style="width:${D}px;height:${HW}px;margin:0 0 0 ${-D / 2}px;transform:translateX(${WB / 2}px) rotateY(90deg)"></i>
      <i class="mb-face mb-floor" style="width:${WB}px;height:${D}px;margin:${-D / 2}px 0 0 ${-WB / 2}px;transform:translateY(${HW}px) rotateX(90deg)"></i>
      <i class="mb-face mb-letters" style="width:${WB - 30}px;height:${D - 40}px;margin:${-(D - 40) / 2}px 0 0 ${-(WB - 30) / 2}px;transform:translateY(${HW - 8}px) rotateX(90deg)"></i>
      <i class="mb-face mb-mouth" style="width:2px;height:2px;margin:-1px 0 0 -1px;transform:translateY(${(HW - R) / 2 + 10}px) translateZ(${D / 2 - 6}px)"></i>
      ${roof}
      <span class="mb-flagarm" style="transform:translateX(${WB / 2 + 3}px) translateY(${HW * 0.55}px) translateZ(${-D * 0.18}px) rotateY(90deg)"><i class="mb-flag"></i></span>
      <span class="mb-doorhinge" style="transform:translateY(${HW}px) translateZ(${D / 2}px)"><i class="mb-face mb-door" style="width:${WB}px;height:${HW + R}px;margin:${-(HW + R)}px 0 0 ${-WB / 2}px;border-radius:${R}px ${R}px 0 0 / ${R}px ${R}px 0 0"><b class="mb-handle"></b></i></span>
    </span></span>`;
  return wrap;
}
