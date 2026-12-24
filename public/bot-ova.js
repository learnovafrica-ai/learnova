/* learnOVA mascot: a glossy orange helper bot with a dark visor, glowing eyes, black ear cups,
   a yellow-tipped antenna, a floating body and silver claw hands.
   It is the only bot design in the app. bot3d(cls, scale) returns its markup; state classes
   (talk, wave, cheer, hmm, sleep, go, fly, ignite, reading, spin) are set on #robot or on the wrapper. */
(function () {
  var N = 0;

  // One arm, drawn for the left side (hanging down and out). The right arm is this same art mirrored.
  function armArt() {
    return '<circle cx="62" cy="157" r="8" fill="url(#@metal)"/>' +
      '<path d="M60 160L47 178" stroke="#5d718c" stroke-width="10" stroke-linecap="round"/>' +
      '<path d="M60 160L47 178" stroke="url(#@metal)" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M55.5 166.5l5 4M51.5 172l5 4" stroke="#4f5f76" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="43" cy="184" r="12.5" fill="url(#@black)"/>' +
      '<path d="M34 180q5-6 12-5" stroke="#ffffff" stroke-opacity=".22" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
      '<circle cx="42" cy="193" r="6.5" fill="url(#@yellow)"/>' +
      '<g transform="translate(40 198) rotate(14)">' +
      '<path d="M-2 0Q-14 6-11.5 20Q-9.5 25-6.5 19Q-6.5 10 1.5 5Z" fill="url(#@silver)" stroke="#5d718c" stroke-width="1"/>' +
      '<path d="M2 0Q14 6 11.5 20Q9.5 25 6.5 19Q6.5 10-1.5 5Z" fill="url(#@silver)" stroke="#5d718c" stroke-width="1"/>' +
      '<circle cx="0" cy="1" r="4" fill="#233f6f"/></g>';
  }

  function art() {
    var id = 'ova' + (++N) + '-';
    var s =
      '<svg class="ova-svg" viewBox="0 0 200 232" xmlns="http://www.w3.org/2000/svg" focusable="false">' +
      '<defs>' +
      '<linearGradient id="@shell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd25a"/><stop offset=".42" stop-color="#ffa51c"/><stop offset="1" stop-color="#ee7a00"/></linearGradient>' +
      '<linearGradient id="@bezel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a84c00"/><stop offset="1" stop-color="#d9720a"/></linearGradient>' +
      '<radialGradient id="@screen" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#213b68"/><stop offset=".65" stop-color="#13223c"/><stop offset="1" stop-color="#0c1626"/></radialGradient>' +
      '<linearGradient id="@black" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#233e6e"/><stop offset=".5" stop-color="#101d32"/><stop offset="1" stop-color="#080e19"/></linearGradient>' +
      '<linearGradient id="@metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9e9e9"/><stop offset=".5" stop-color="#a3a8b1"/><stop offset="1" stop-color="#5c708b"/></linearGradient>' +
      '<linearGradient id="@silver" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3f3f3"/><stop offset="1" stop-color="#7d8fa8"/></linearGradient>' +
      '<radialGradient id="@yellow" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff6a8"/><stop offset=".5" stop-color="#ffd51f"/><stop offset="1" stop-color="#d99a00"/></radialGradient>' +
      '<filter id="@glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="4.5"/></filter>' +
      '</defs>' +
      '<ellipse class="ova-shadow" cx="100" cy="223" rx="42" ry="5.5" fill="#000" opacity=".26"/>' +
      '<g class="ova-bob"><g class="ova-rig">' +

      // arms sit behind the body
      '<g class="ova-arm l">' + armArt() + '</g>' +
      '<g class="ova-arm r"><g transform="translate(200 0) scale(-1 1)">' + armArt() + '</g></g>' +

      // neck
      '<rect x="88" y="122" width="24" height="22" rx="6" fill="#1b3055"/>' +
      '<path d="M90 130h20M90 136h20" stroke="#404d5f" stroke-width="2"/>' +

      // body, front and back
      '<g class="ova-body">' +
      '<path d="M68 143Q100 134 132 143Q145 147 142 163L136 193Q134 205 121 205H79Q66 205 64 193L58 163Q55 147 68 143Z" fill="url(#@shell)"/>' +
      '<path d="M70 150Q100 141 130 150" stroke="#fff" stroke-opacity=".42" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
      '<path d="M68 196Q100 206 132 196" stroke="#b85c00" stroke-opacity=".55" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '</g>' +

      // head: antenna and ear cups tilt with it
      '<g class="ova-head">' +
      '<rect x="98" y="16" width="4" height="26" fill="#13223c"/>' +
      '<rect x="84" y="31" width="32" height="12" rx="6" fill="url(#@black)"/>' +
      '<circle class="ova-ball" cx="100" cy="13" r="10" fill="url(#@yellow)"/>' +
      '<ellipse cx="96.5" cy="9.5" rx="3.5" ry="2.5" fill="#fff" opacity=".6"/>' +
      '<rect x="12" y="60" width="26" height="48" rx="12" fill="url(#@black)"/>' +
      '<rect x="162" y="60" width="26" height="48" rx="12" fill="url(#@black)"/>' +
      '<path d="M18 70v26" stroke="#fff" stroke-opacity=".2" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M168 70v26" stroke="#fff" stroke-opacity=".12" stroke-width="2.5" stroke-linecap="round"/>' +
      '<rect x="27" y="35" width="146" height="94" rx="38" fill="url(#@shell)"/>' +
      '<path d="M42 52Q58 41 84 40" stroke="#fff" stroke-opacity=".5" stroke-width="4.5" fill="none" stroke-linecap="round"/>' +
      '<path d="M44 118Q100 134 156 118" stroke="#b85c00" stroke-opacity=".4" stroke-width="4" fill="none" stroke-linecap="round"/>' +

      // face (front)
      '<g class="ova-face">' +
      '<rect x="40" y="48" width="120" height="68" rx="28" fill="url(#@bezel)"/>' +
      '<rect x="45" y="53" width="110" height="58" rx="24" fill="url(#@screen)"/>' +
      '<path d="M56 64Q66 58 84 58" stroke="#fff" stroke-opacity=".18" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<g class="ova-eyes">' +
      '<g class="eye-o">' +
      '<circle cx="77" cy="82" r="17" fill="#1f7bff" opacity=".9" filter="url(#@glow)"/><circle cx="123" cy="82" r="17" fill="#1f7bff" opacity=".75" filter="url(#@glow)"/>' +
      '<circle cx="77" cy="82" r="11.5" fill="#d8f0ff" stroke="#4aa8ff" stroke-width="3"/><circle cx="123" cy="82" r="11.5" fill="#d8f0ff" stroke="#4aa8ff" stroke-width="3"/>' +
      '</g>' +
      '<g class="eye-h" fill="none" stroke="#8fcaff" stroke-width="5.5" stroke-linecap="round"><path d="M65 87Q77 72 89 87"/><path d="M111 87Q123 72 135 87"/></g>' +
      '<g class="eye-z" fill="none" stroke="#8fcaff" stroke-width="4.5" stroke-linecap="round"><path d="M66 85h22"/><path d="M112 85h22"/></g>' +
      '</g>' +
      '<rect class="ova-mouth" x="90" y="98" width="20" height="4.5" rx="2.25" fill="#f8c8a6"/>' +
      '</g>' +

      (new Date().getMonth() === 11 ?  // Santa hat, December only
        '<g class="ova-santa"><path d="M46 44C54 6 92-10 122 6C146 16 166 24 178 52C160 40 148 38 146 44Z" fill="#d3202a"/>' +
        '<path d="M70 26Q92 4 120 12" stroke="#fff" stroke-opacity=".3" stroke-width="4" fill="none" stroke-linecap="round"/>' +
        '<rect x="38" y="36" width="118" height="19" rx="9.5" fill="#fff"/><circle cx="178" cy="56" r="13" fill="#fff"/></g>' : '') +
      '</g>' +   // head
      '</g></g>' + // rig, bob
      '</svg>';
    return s.replace(/@/g, id);
  }

  // cls: extra state classes, written with a leading space (' spin cheer'); scale: size multiplier
  window.bot3d = function (cls, scale) {
    return '<div class="ova' + (cls || '') + '" style="--s:' + (scale || 1) + '" aria-hidden="true">' + art() + '</div>';
  };

  function mountMain() {
    var r = document.getElementById('robot');
    if (r && !r.querySelector('.ova')) r.innerHTML = window.bot3d('', 1);
  }
  mountMain();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountMain);

  // the eyes and head follow the pointer
  document.addEventListener('pointermove', function (e) {
    var el = document.getElementById('robot');
    if (!el || window.FLYING) return;
    try { if (typeof asleep !== 'undefined' && asleep) return; } catch (x) { }
    var ova = el.querySelector('.ova');
    if (!ova) return;
    var b = el.getBoundingClientRect(),
      dx = e.clientX - (b.left + b.width / 2),
      dy = e.clientY - (b.top + b.height / 2),
      d = Math.max(1, Math.hypot(dx, dy)),
      k = Math.min(1, d / 220);
    ova.style.setProperty('--ex', (dx / d * k * 5).toFixed(2));
    ova.style.setProperty('--ey', (dy / d * k * 3.5).toFixed(2));
    ova.style.setProperty('--hr', (-3 + dx / d * k * 7).toFixed(1));
  }, { passive: true });
})();
