import type {FC} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';

/**
 * NUEVO PERSONAJE DESDE CERO.
 *
 * No hay PNG, GIF ni recurso externo. El tigre es un SVG original,
 * visible desde el fotograma 0 y animado exclusivamente por fotogramas.
 * Los gestos NO se presentan como un retrato histórico de Manuel Lozada.
 */
export const TigreAnimado: FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const bob = Math.sin(t * Math.PI * 1.7) * 6;
  const head = Math.sin(t * Math.PI * 0.82) * 3;
  const blink = (frame % (fps * 3.3) > fps * 3.3 - 4) ? 1.8 : 16;
  const mouth = 3.5 + Math.abs(Math.sin(frame * 0.19)) * 8;
  const wave = -17 + Math.sin(t * Math.PI * 2.1) * 15;

  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 620 850"
      preserveAspectRatio="xMidYMax meet"
      role="img"
      aria-label="Tigre ilustrado con sombrero, chaqueta y banda roja"
    >
      <defs>
        <linearGradient id="nuevo-tigre-pelo" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffcf77"/>
          <stop offset="45%" stopColor="#ec9a41"/>
          <stop offset="100%" stopColor="#ae5c29"/>
        </linearGradient>
        <linearGradient id="nuevo-tigre-ropa" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#51453d"/>
          <stop offset="50%" stopColor="#2d2928"/>
          <stop offset="100%" stopColor="#171b1c"/>
        </linearGradient>
        <linearGradient id="nuevo-tigre-sombrero" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#c9a47c"/>
          <stop offset="55%" stopColor="#8a694d"/>
          <stop offset="100%" stopColor="#493b30"/>
        </linearGradient>
        <filter id="nuevo-tigre-sombra" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="1" dy="16" stdDeviation="12"
            floodColor="#100b08" floodOpacity="0.45"/>
        </filter>
      </defs>

      <g transform={'translate(0 ' + bob + ')'} filter="url(#nuevo-tigre-sombra)">
        {/* Cola, siempre visible a la derecha del cuerpo */}
        <path d="M470 665C590 655 622 737 560 793" fill="none"
          stroke="#d78438" strokeWidth="37" strokeLinecap="round"/>
        <path d="M575 774L557 794" fill="none"
          stroke="#31241e" strokeWidth="20" strokeLinecap="round"/>

        {/* Ropa y piernas, con volumen sencillo y silueta evidente */}
        <path d="M171 548C186 475 253 457 299 461L415 453C486 463 539 511 547 595L575 826L103 826L123 608C126 586 147 555 171 548Z"
          fill="url(#nuevo-tigre-ropa)" stroke="#120f0e" strokeWidth="10"/>
        <path d="M270 462L318 571L359 638L416 461L430 819L243 822Z"
          fill="#ead3b4" stroke="#5e493b" strokeWidth="8"/>
        <path d="M265 477L332 599L261 650L185 540Z"
          fill="#463a36" stroke="#241c1c" strokeWidth="7"/>
        <path d="M413 473L337 602L427 675L521 548Z"
          fill="#423530" stroke="#241c1c" strokeWidth="7"/>
        <path d="M211 480L275 463L477 824L398 827Z"
          fill="#923b38" stroke="#54292a" strokeWidth="7"/>
        <path d="M234 508L411 818" fill="none" stroke="#dca776"
          strokeWidth="5" opacity="0.63"/>

        {/* Brazo izquierdo */}
        <path d="M191 547C126 570 111 674 120 754L169 802L236 776L223 665L260 577Z"
          fill="#3a322e" stroke="#171516" strokeWidth="9"/>
        <path d="M151 771L238 762L241 796L167 809Z"
          fill="#e2c9a9" stroke="#493b33" strokeWidth="6"/>
        <ellipse cx="205" cy="803" rx="33" ry="29"
          fill="#db8b45" stroke="#5c3728" strokeWidth="7"/>

        {/* Brazo derecho gesticulando */}
        <g transform={'rotate(' + wave + ' 485 559)'}>
          <path d="M476 551Q548 544 577 632L583 738L514 754L488 656L459 607Z"
            fill="#39302c" stroke="#151314" strokeWidth="9"/>
          <path d="M516 724L580 716L592 749L530 758Z"
            fill="#e6ceb0" stroke="#554739" strokeWidth="7"/>
          <path d="M538 756Q550 726 579 741L601 771Q604 802 573 811Q538 804 535 785Z"
            fill="#d88541" stroke="#5a3523" strokeWidth="7"/>
          <path d="M572 759L594 778M563 773L587 796"
            stroke="#a65c2b" strokeWidth="4" strokeLinecap="round"/>
        </g>

        {/* Cinturón */}
        <path d="M214 765Q337 779 516 760L520 797Q351 820 218 797Z"
          fill="#2a201e" stroke="#a5835f" strokeWidth="7"/>
        <ellipse cx="361" cy="785" rx="40" ry="24"
          fill="#c2a270" stroke="#4b3528" strokeWidth="6"/>
        <ellipse cx="361" cy="785" rx="25" ry="13"
          fill="none" stroke="#6c4e37" strokeWidth="3"/>

        {/* Cuello */}
        <path d="M265 413L284 490Q352 538 419 480L444 402"
          fill="#ce7c34" stroke="#75441e" strokeWidth="8"/>
        <path d="M290 483Q358 508 414 479" fill="none"
          stroke="#f7ddbb" strokeWidth="12"/>

        {/* Cabeza articulada */}
        <g transform={'rotate(' + head + ' 340 320)'}>
          {/* Orejas */}
          <path d="M206 240Q149 175 186 148Q228 130 264 201Z"
            fill="#dd903f" stroke="#513320" strokeWidth="10"/>
          <path d="M472 241Q527 176 498 150Q457 131 425 200Z"
            fill="#dd903f" stroke="#513320" strokeWidth="10"/>
          <path d="M196 202L212 172L236 217Z" fill="#aa655e"/>
          <path d="M470 217L492 173L475 200Z" fill="#aa655e"/>

          {/* Pelaje naranja: bloque de color dominante e imposible de confundir */}
          <path d="M233 192C181 224 179 301 192 377C202 448 252 496 336 511C427 522 494 465 513 385C530 305 510 229 468 196C406 157 294 151 233 192Z"
            fill="url(#nuevo-tigre-pelo)"
            stroke="#3a241b" strokeWidth="13"/>

          {/* Rayas laterales */}
          <path d="M194 269L249 297L197 317M188 331L260 351L203 377"
            fill="#362522" stroke="#362522" strokeWidth="10"/>
          <path d="M511 271L460 297L508 316M516 335L455 354L496 382"
            fill="#362522" stroke="#362522" strokeWidth="10"/>
          <path d="M256 182L294 264L312 187M346 180L349 268L380 182M416 185L394 263L461 222"
            fill="#33231f" stroke="#33231f" strokeWidth="8"/>

          {/* Mejillas claras */}
          <path d="M244 359Q292 340 339 376Q390 342 457 360L480 419Q442 480 352 490Q255 491 213 420Z"
            fill="#f1e0c4" stroke="#563b31" strokeWidth="7"/>

          {/* Cejas */}
          <path d="M235 318Q276 289 309 315M383 313Q427 284 465 319"
            fill="none" stroke="#2b201c" strokeWidth="16" strokeLinecap="round"/>

          {/* Ojos. La altura cambia para crear el parpadeo. */}
          <ellipse cx="274" cy="331" rx="30" ry={blink}
            fill="#fff4da" stroke="#6d442c" strokeWidth="5"/>
          <ellipse cx="418" cy="331" rx="30" ry={blink}
            fill="#fff4da" stroke="#6d442c" strokeWidth="5"/>
          <ellipse cx="281" cy="332" rx="8" ry={Math.max(1.2, blink*0.75)} fill="#191715"/>
          <ellipse cx="412" cy="332" rx="8" ry={Math.max(1.2, blink*0.75)} fill="#191715"/>

          {/* Hocico y boca */}
          <path d="M316 381L384 381L351 410Z"
            fill="#48302c" stroke="#362524" strokeWidth="5"/>
          <path d="M351 410L351 427" fill="none" stroke="#49332b" strokeWidth="5"/>
          <ellipse cx="352" cy="438" rx="31" ry={mouth}
            fill="#60362a"/>
          <path d="M276 454Q352 493 424 452"
            fill="none" stroke="#bdab90" strokeWidth="8"/>
          {/* Bigotes */}
          <path d="M264 401L199 394M268 420L192 432M438 401L500 391M437 421L503 434"
            fill="none" stroke="#f8ecda" strokeWidth="4" strokeLinecap="round"/>

          {/* Sombrero grande, característico de la versión caricatura */}
          <path d="M228 198L243 94Q342 40 450 100L477 196Z"
            fill="url(#nuevo-tigre-sombrero)" stroke="#423125" strokeWidth="10"/>
          <path d="M236 165Q349 125 462 167L461 200Q352 187 226 203Z"
            fill="#584737" stroke="#302720" strokeWidth="7"/>
          <ellipse cx="347" cy="209" rx="300" ry="60"
            fill="url(#nuevo-tigre-sombrero)" stroke="#413129" strokeWidth="11"/>
          <path d="M59 210Q347 165 637 206" fill="none"
            stroke="#f6d8a8" strokeWidth="5" opacity="0.45"/>
          <path d="M66 228Q345 264 629 226" fill="none"
            stroke="#45382d" strokeWidth="8" opacity="0.78"/>
        </g>
      </g>
    </svg>
  );
};
