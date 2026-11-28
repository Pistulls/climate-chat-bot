// The angry commenter, from the "Angry man avatar" artboard of the ClimateAnimation design
// canvas, drawn as designed. It sits under the speech bubble while a reply is written, as
// the bubble's speaker. Its classes carry an avatar- prefix because the road scene's
// stylesheet has animations of its own. Decorative: the caption beside it says whose
// comment it is.

export default function AngryAvatar() {
  return (
    <svg class="avatar" viewBox="0 0 512 512" aria-hidden="true" >
<defs>
<clipPath id="angry-avatar-clip"><circle cx="256" cy="256" r="240" /></clipPath>
</defs>
<g clip-path="url(#angry-avatar-clip)">
<path d="M120 560 Q130 430 256 420 Q382 430 392 560 Z" fill="#2B4C7E" />
<path d="M210 424 L256 470 L302 424 Z" fill="#F4F6F2" />
<path d="M240 446 L256 500 L272 446 L256 432 Z" fill="#D7263D" />
<rect x="222" y="370" width="68" height="62" rx="20" fill="#E0A07A" />
</g>
<g transform="rotate(-13 256 330) translate(10 -4)"><g class="avatar-shake">
<ellipse cx="136" cy="262" rx="26" ry="36" fill="#E9A984" />
<ellipse cx="376" cy="262" rx="26" ry="36" fill="#E9A984" />
<ellipse cx="138" cy="262" rx="12" ry="20" fill="#D98E6A" />
<ellipse cx="374" cy="262" rx="12" ry="20" fill="#D98E6A" />
<path d="M146 230 Q146 120 256 116 Q366 120 366 230 L366 300 Q366 392 256 398 Q146 392 146 300 Z" fill="#F2B48A" />
<path class="avatar-flush" d="M150 250 Q150 140 256 134 Q362 140 362 250 L362 300 Q362 388 256 394 Q150 388 150 300 Z" fill="#E5383B" />
<path d="M140 210 Q132 104 256 92 Q384 104 372 210 Q352 150 300 146 Q262 166 214 150 Q166 156 140 210 Z" fill="#3B2A20" />
<path d="M190 330 Q200 372 256 378 Q312 372 322 330 Q312 396 256 400 Q200 396 190 330 Z" fill="#C9906C" opacity="0.5" />
<g class="avatar-brow">
<path d="M170 214 L242 240 L238 256 L166 236 Z" fill="#2A1C14" />
<path d="M342 214 L270 240 L274 256 L346 236 Z" fill="#2A1C14" />
</g>
<path d="M182 262 Q210 250 238 266 Q214 290 186 278 Z" fill="#FFFFFF" />
<path d="M330 262 Q302 250 274 266 Q298 290 326 278 Z" fill="#FFFFFF" />
<circle cx="224" cy="263" r="8" fill="#1F2A33" />
<circle cx="300" cy="263" r="8" fill="#1F2A33" />
<path d="M248 268 Q256 300 244 314 Q256 322 270 314" fill="none" stroke="#C9806A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
<path d="M214 318 Q262 300 312 316 Q330 352 300 384 Q262 404 226 384 Q200 354 214 318 Z" fill="#5A0F0A" stroke="#7A1F12" stroke-width="5" stroke-linejoin="round" /><path d="M220 322 Q262 306 308 320 L304 334 Q262 322 222 336 Z" fill="#FFFFFF" /><path d="M238 383 Q262 362 294 378 Q290 392 262 396 Q240 394 238 383 Z" fill="#E5566A" /><path d="M240 328 V318 M256 324 V312 M272 322 V310 M288 324 V313" stroke="#C9CED3" stroke-width="2" stroke-linecap="round" /><path d="M290 346 Q300 340 304 350" fill="none" stroke="#7A1F12" stroke-width="3" stroke-linecap="round" opacity="0.6" />
<path d="M176 300 Q186 296 194 300 M318 300 Q326 296 336 300" fill="none" stroke="#E5383B" stroke-width="4" stroke-linecap="round" opacity="0.7" />
</g></g>
<g ><g transform="translate(402 112) rotate(-12)"><g class="avatar-cuss" style={{ "animation-delay": "0.00s" }}><text x="0" y="0" text-anchor="middle" dominant-baseline="central" font-family="Arial Black, Impact, Helvetica, sans-serif" font-weight="900" font-size="58" fill="#C1121F" stroke="#1F2A33" stroke-width="3" paint-order="stroke" stroke-linejoin="round">#</text></g></g><g transform="translate(452 190) rotate(10)"><g class="avatar-cuss" style={{ "animation-delay": "-0.17s" }}><text x="0" y="0" text-anchor="middle" dominant-baseline="central" font-family="Arial Black, Impact, Helvetica, sans-serif" font-weight="900" font-size="50" fill="#FFB020" stroke="#1F2A33" stroke-width="3" paint-order="stroke" stroke-linejoin="round">@</text></g></g><g transform="translate(350 64) rotate(8)"><g class="avatar-cuss" style={{ "animation-delay": "-0.34s" }}><text x="0" y="0" text-anchor="middle" dominant-baseline="central" font-family="Arial Black, Impact, Helvetica, sans-serif" font-weight="900" font-size="46" fill="#2EC4B6" stroke="#1F2A33" stroke-width="3" paint-order="stroke" stroke-linejoin="round">$</text></g></g><g transform="translate(470 268) rotate(-8)"><g class="avatar-cuss" style={{ "animation-delay": "-0.51s" }}><text x="0" y="0" text-anchor="middle" dominant-baseline="central" font-family="Arial Black, Impact, Helvetica, sans-serif" font-weight="900" font-size="42" fill="#7B5CD6" stroke="#1F2A33" stroke-width="3" paint-order="stroke" stroke-linejoin="round">%</text></g></g><g transform="translate(292 50) rotate(-6)"><g class="avatar-cuss" style={{ "animation-delay": "-0.68s" }}><text x="0" y="0" text-anchor="middle" dominant-baseline="central" font-family="Arial Black, Impact, Helvetica, sans-serif" font-weight="900" font-size="48" fill="#C1121F" stroke="#1F2A33" stroke-width="3" paint-order="stroke" stroke-linejoin="round">!</text></g></g><g transform="translate(118 118) rotate(12)"><g class="avatar-cuss" style={{ "animation-delay": "-0.85s" }}><text x="0" y="0" text-anchor="middle" dominant-baseline="central" font-family="Arial Black, Impact, Helvetica, sans-serif" font-weight="900" font-size="54" fill="#FFB020" stroke="#1F2A33" stroke-width="3" paint-order="stroke" stroke-linejoin="round">*</text></g></g><g transform="translate(78 196) rotate(-10)"><g class="avatar-cuss" style={{ "animation-delay": "-1.02s" }}><text x="0" y="0" text-anchor="middle" dominant-baseline="central" font-family="Arial Black, Impact, Helvetica, sans-serif" font-weight="900" font-size="44" fill="#7B5CD6" stroke="#1F2A33" stroke-width="3" paint-order="stroke" stroke-linejoin="round">&amp;</text></g></g><g transform="translate(196 58) rotate(14)"><g class="avatar-cuss" style={{ "animation-delay": "-1.19s" }}><text x="0" y="0" text-anchor="middle" dominant-baseline="central" font-family="Arial Black, Impact, Helvetica, sans-serif" font-weight="900" font-size="38" fill="#2EC4B6" stroke="#1F2A33" stroke-width="3" paint-order="stroke" stroke-linejoin="round">#</text></g></g></g>
</svg>
  );
}
