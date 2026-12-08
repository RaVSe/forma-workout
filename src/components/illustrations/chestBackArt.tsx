import React from 'react';

export interface ArtPalette {
  ink: string;
  machine: string;
  accent: string;
  fill: string;
}

export function renderChestBackArt(key: string, p: ArtPalette): React.ReactNode | null {
  const { ink, machine, accent, fill } = p;

  switch (key) {
    // ==================== CHEST (15) ====================
    case 'chest_barbell_bench':
      return (
        <g>
          {/* Side-view flat bench with uprights */}
          <line x1="17" y1="22" x2="17" y2="54" stroke={machine} strokeWidth="2.4" strokeLinecap="round" opacity="0.6" />
          <rect x="11" y="42" width="40" height="4.5" rx="2.2" fill={machine} opacity="0.52" />
          <line x1="46" y1="46.5" x2="46" y2="54" stroke={machine} strokeWidth="2.5" strokeLinecap="round" />
          {/* Supine lifter in side profile */}
          <circle cx="19" cy="36" r="4" fill={ink} />
          <path d="M23 39 L41 39 L48 45 L50 53" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Arm pressing straight up to side-view circular barbell plate */}
          <path d="M29 38 L29 21" stroke={ink} strokeWidth="3.1" strokeLinecap="round" />
          {/* End-on side view of barbell: round plate + inner ring + bar collar */}
          <circle cx="29" cy="19" r="8.2" fill={fill} stroke={accent} strokeWidth="1.9" />
          <circle cx="29" cy="19" r="4.6" fill="none" stroke={accent} strokeWidth="1.2" opacity="0.6" />
          <circle cx="29" cy="19" r="2.1" fill={ink} />
          {/* Upward press motion cue */}
          <path d="M43 24 L43 13 M40.5 15.5 L43 13 L45.5 15.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );

    case 'chest_incline_barbell_bench':
      return (
        <g>
          {/* 35 deg incline bench in side profile */}
          <path d="M13 26 L33 44 L48 44" stroke={machine} strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.55" />
          <line x1="20" y1="34" x2="20" y2="54" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="44" y1="44" x2="44" y2="54" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          {/* Lifter angled up */}
          <circle cx="20" cy="22" r="4" fill={ink} />
          <path d="M23 26 L35 39 L45 41 L50 53" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M29 31 L34 16" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          {/* End-on side view barbell plate */}
          <circle cx="34.5" cy="15.5" r="7.5" fill={fill} stroke={accent} strokeWidth="1.9" />
          <circle cx="34.5" cy="15.5" r="2" fill={ink} />
          {/* Incline angle indicator */}
          <path d="M12 43 L22 43 M18 39 A6 6 0 0 1 20 43" stroke={accent} strokeWidth="1.4" fill="none" opacity="0.7" />
        </g>
      );

    case 'chest_decline_barbell_bench':
      return (
        <g>
          {/* Decline bench: head low on left, knees hooked high on right */}
          <path d="M14 44 L42 32 L48 39" stroke={machine} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.55" />
          <line x1="20" y1="42" x2="20" y2="54" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="42" y1="34" x2="42" y2="54" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          {/* Head-down lifter */}
          <circle cx="17" cy="40" r="3.8" fill={ink} />
          <path d="M21 38 L41 29 L48 37 L46 46" stroke={ink} strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M28 34 L26 17" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          {/* End-on side view barbell plate */}
          <circle cx="26" cy="16.5" r="7.5" fill={fill} stroke={accent} strokeWidth="1.9" />
          <circle cx="26" cy="16.5" r="2" fill={ink} />
        </g>
      );

    case 'chest_dumbbell_bench':
      return (
        <g>
          <rect x="11" y="43" width="40" height="4.5" rx="2.2" fill={machine} opacity="0.5" />
          <line x1="17" y1="47.5" x2="17" y2="54" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="45" y1="47.5" x2="45" y2="54" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="19" cy="37" r="3.9" fill={ink} />
          <path d="M23 40 L40 40 L48 46 L50 53" stroke={ink} strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Two independent arms */}
          <path d="M26 39 L24 23 M33 39 L37 23" stroke={ink} strokeWidth="2.7" strokeLinecap="round" />
          {/* Two distinct dumbbells */}
          <rect x="19" y="17" width="10" height="5.5" rx="2.5" fill={fill} stroke={accent} strokeWidth="1.5" />
          <rect x="32" y="17" width="10" height="5.5" rx="2.5" fill={fill} stroke={accent} strokeWidth="1.5" />
          <path d="M24 13 L28 9 M37 13 L33 9" stroke={accent} strokeWidth="1.7" strokeLinecap="round" />
        </g>
      );

    case 'chest_incline_dumbbell_bench':
      return (
        <g>
          <path d="M13 28 L33 44 L48 44" stroke={machine} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.52" />
          <line x1="20" y1="36" x2="20" y2="54" stroke={machine} strokeWidth="2.3" strokeLinecap="round" />
          <line x1="44" y1="44" x2="44" y2="54" stroke={machine} strokeWidth="2.3" strokeLinecap="round" />
          <circle cx="20" cy="23" r="3.9" fill={ink} />
          <path d="M24 27 L35 39 L46 41 L50 53" stroke={ink} strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M28 31 L27 15 M32 34 L39 18" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
          <rect x="22" y="10" width="9" height="5" rx="2.4" fill={fill} stroke={accent} strokeWidth="1.4" />
          <rect x="35" y="13" width="9" height="5" rx="2.4" fill={fill} stroke={accent} strokeWidth="1.4" />
        </g>
      );

    case 'chest_smith_bench':
      return (
        <g>
          {/* Distinct vertical Smith Machine guide rails */}
          <line x1="27" y1="8" x2="27" y2="54" stroke={machine} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="33" y1="8" x2="33" y2="54" stroke={machine} strokeWidth="1.6" strokeDasharray="3 3" opacity="0.65" />
          <line x1="23" y1="9" x2="37" y2="9" stroke={machine} strokeWidth="2.8" strokeLinecap="round" />
          {/* Bench */}
          <rect x="12" y="43" width="38" height="4" rx="2" fill={machine} opacity="0.45" />
          {/* Lifter */}
          <circle cx="19" cy="37" r="3.8" fill={ink} />
          <path d="M23 40 L41 40 L48 47 L49 53" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M30 39 L30 22" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />
          {/* Guided carriage plate */}
          <rect x="24" y="17" width="12" height="9" rx="3" fill={fill} stroke={accent} strokeWidth="1.6" />
          <circle cx="30" cy="21.5" r="2" fill={ink} />
        </g>
      );

    case 'chest_machine_press':
      return (
        <g>
          {/* Upright seated chest press machine */}
          <path d="M16 14 L16 44 L34 44" stroke={machine} strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.55" />
          <line x1="23" y1="44" x2="23" y2="54" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          {/* Weight stack behind */}
          <rect x="9" y="20" width="5" height="24" rx="1.8" fill={fill} stroke={accent} strokeWidth="1.3" />
          {/* Seated person pushing straight forward */}
          <circle cx="23" cy="18" r="4" fill={ink} />
          <path d="M23 23 L23 40 L34 41 L36 53" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Horizontal forward press arm & handle */}
          <path d="M24 27 L45 27" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          <line x1="45" y1="21" x2="45" y2="33" stroke={accent} strokeWidth="3" strokeLinecap="round" />
          {/* Forward arrow */}
          <path d="M49 27 L55 27 M52.5 24.5 L55 27 L52.5 29.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );

    case 'chest_wide_hammer_press':
      return (
        <g>
          {/* Top-down / front view of wide converging side-lever Hammer Chest Press */}
          <circle cx="32" cy="18" r="4.5" fill={ink} />
          {/* Wide chest torso highlight */}
          <rect x="24" y="25" width="16" height="14" rx="5" fill={fill} opacity="0.7" stroke={ink} strokeWidth="2.2" />
          {/* Wide side-mounted Hammer arms pushing inward from outside */}
          <path d="M24 29 L12 31 L14 42" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M40 29 L52 31 L50 42" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Side lever plate handles */}
          <rect x="8.5" y="39" width="9" height="5.5" rx="2.5" fill={fill} stroke={accent} strokeWidth="1.6" />
          <rect x="46.5" y="39" width="9" height="5.5" rx="2.5" fill={fill} stroke={accent} strokeWidth="1.6" />
          {/* Wide-to-center converging push arrows */}
          <path d="M16 49 L25 53 M21.5 53.5 L25 53 L23.5 49.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M48 49 L39 53 M42.5 53.5 L39 53 L40.5 49.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );

    case 'chest_pec_deck':
      return (
        <g>
          {/* Butterfly Pec Deck vertical forearm pads */}
          <rect x="13" y="21" width="5.5" height="19" rx="2.7" fill={fill} stroke={accent} strokeWidth="1.6" />
          <rect x="45.5" y="21" width="5.5" height="19" rx="2.7" fill={fill} stroke={accent} strokeWidth="1.6" />
          {/* Person centered between butterfly wings */}
          <circle cx="32" cy="17" r="4.2" fill={ink} />
          <path d="M27 25 L37 25 L35 43 L29 43 Z" fill={fill} opacity="0.45" stroke={ink} strokeWidth="2.2" strokeLinejoin="round" />
          {/* Bent elbows against butterfly pads */}
          <path d="M27 28 L18.5 31 L18.5 23 M37 28 L45.5 31 L45.5 23" stroke={ink} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Curved squeeze inward arrows */}
          <path d="M18 46 Q25 51 30 47" stroke={accent} strokeWidth="1.9" strokeLinecap="round" fill="none" />
          <path d="M46 46 Q39 51 34 47" stroke={accent} strokeWidth="1.9" strokeLinecap="round" fill="none" />
          <path d="M28 45.5 L30.5 47 L28.5 49.5 M36 45.5 L33.5 47 L35.5 49.5" stroke={accent} strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'chest_cable_crossover_high':
      return (
        <g>
          {/* Tall cable columns */}
          <line x1="10" y1="10" x2="10" y2="54" stroke={machine} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="54" y1="10" x2="54" y2="54" stroke={machine} strokeWidth="2.6" strokeLinecap="round" />
          {/* High pulley cables angling DOWN */}
          <line x1="10" y1="14" x2="25" y2="35" stroke={accent} strokeWidth="1.8" strokeDasharray="2.5 2" />
          <line x1="54" y1="14" x2="39" y2="35" stroke={accent} strokeWidth="1.8" strokeDasharray="2.5 2" />
          <circle cx="10" cy="14" r="2.5" fill={accent} />
          <circle cx="54" cy="14" r="2.5" fill={accent} />
          {/* Person pulling downward in front */}
          <circle cx="32" cy="19" r="4" fill={ink} />
          <path d="M32 24 L32 39 M32 39 L27 53 M32 39 L37 53" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          <path d="M32 26 L25 35 M32 26 L39 35" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="25" cy="35" r="2.5" fill={fill} stroke={accent} strokeWidth="1.4" />
          <circle cx="39" cy="35" r="2.5" fill={fill} stroke={accent} strokeWidth="1.4" />
        </g>
      );

    case 'chest_cable_crossover_low':
      return (
        <g>
          <line x1="10" y1="10" x2="10" y2="54" stroke={machine} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="54" y1="10" x2="54" y2="54" stroke={machine} strokeWidth="2.6" strokeLinecap="round" />
          {/* LOW pulley cables angling UP to upper chest */}
          <line x1="10" y1="49" x2="25" y2="27" stroke={accent} strokeWidth="1.8" strokeDasharray="2.5 2" />
          <line x1="54" y1="49" x2="39" y2="27" stroke={accent} strokeWidth="1.8" strokeDasharray="2.5 2" />
          <circle cx="10" cy="49" r="2.5" fill={accent} />
          <circle cx="54" cy="49" r="2.5" fill={accent} />
          {/* Person scooping upward */}
          <circle cx="32" cy="18" r="4" fill={ink} />
          <path d="M32 23 L32 39 M32 39 L27 53 M32 39 L37 53" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          <path d="M32 26 L25 27 M32 26 L39 27" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="25" cy="27" r="2.6" fill={fill} stroke={accent} strokeWidth="1.4" />
          <circle cx="39" cy="27" r="2.6" fill={fill} stroke={accent} strokeWidth="1.4" />
          <path d="M32 10 L32 6 M29.5 8 L32 6 L34.5 8" stroke={accent} strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'chest_dumbbell_fly':
      return (
        <g>
          {/* End-on view of flat bench showing wide semi-circle dumbbell fly arc */}
          <rect x="25" y="40" width="14" height="5" rx="2.5" fill={machine} opacity="0.55" />
          <line x1="32" y1="45" x2="32" y2="54" stroke={machine} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="32" cy="34" r="4.2" fill={ink} />
          {/* Wide outstretched arms */}
          <path d="M28 36 Q18 35 12 27" stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M36 36 Q46 35 52 27" stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none" />
          <circle cx="12" cy="26" r="3.4" fill={fill} stroke={accent} strokeWidth="1.6" />
          <circle cx="52" cy="26" r="3.4" fill={fill} stroke={accent} strokeWidth="1.6" />
          {/* Wide fly arc overhead */}
          <path d="M15 20 Q32 8 49 20" stroke={accent} strokeWidth="1.8" strokeDasharray="3 2.5" fill="none" />
          <circle cx="32" cy="14" r="2.2" fill={accent} />
        </g>
      );

    case 'chest_dumbbell_pullover':
      return (
        <g>
          {/* Bench */}
          <rect x="20" y="38" width="28" height="4.5" rx="2.2" fill={machine} opacity="0.5" />
          <line x1="26" y1="42.5" x2="26" y2="54" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="44" y1="42.5" x2="44" y2="54" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          {/* Lifter lying, arms stretching BACK behind head with dumbbell */}
          <circle cx="24" cy="32" r="3.8" fill={ink} />
          <path d="M27 35 L43 35 L49 43 L50 53" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Long pullover arm reaching behind head */}
          <path d="M30 34 L15 24" stroke={ink} strokeWidth="2.9" strokeLinecap="round" />
          {/* Vertical dumbbell behind head */}
          <rect x="9.5" y="19" width="7" height="10" rx="3" transform="rotate(-35 13 24)" fill={fill} stroke={accent} strokeWidth="1.6" />
          {/* Overhead arc arrow showing pullover sweep */}
          <path d="M16 14 Q28 8 36 18" stroke={accent} strokeWidth="1.9" strokeLinecap="round" fill="none" />
          <path d="M33 17 L36.5 18.5 L36 14.8" stroke={accent} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );

    case 'chest_dips':
      return (
        <g>
          {/* Parallel dip bars */}
          <path d="M16 32 L16 54 M48 32 L48 54 M12 32 L24 32 M40 32 L52 32" stroke={machine} strokeWidth="2.6" strokeLinecap="round" fill="none" />
          {/* Forward-angled torso for chest focus */}
          <circle cx="37" cy="16" r="4" fill={ink} />
          <path d="M35 21 L29 36 L24 47 M29 36 L33 48" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Flared bent arms */}
          <path d="M34 23 L21 25 L21 32 M34 23 L43 25 L43 32" stroke={ink} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Chest highlight */}
          <circle cx="33" cy="27" r="3.4" fill={fill} stroke={accent} strokeWidth="1.3" />
        </g>
      );

    case 'chest_pushups':
      return (
        <g>
          <line x1="9" y1="49" x2="55" y2="49" stroke={machine} strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
          <circle cx="47" cy="27" r="4" fill={ink} />
          <path d="M43 30 L15 44 L13 48" stroke={ink} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M40 32 L43 40 L42 48" stroke={ink} strokeWidth="2.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="38" cy="34" r="3.2" fill={fill} opacity="0.9" />
          <path d="M31 19 L31 27 M28.5 24.5 L31 27 L33.5 24.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );

    // ==================== BACK (18) ====================
    case 'back_pullups':
      return (
        <g>
          <line x1="10" y1="12" x2="54" y2="12" stroke={machine} strokeWidth="3.2" strokeLinecap="round" />
          {/* Very wide overhand grip */}
          <path d="M16 12 L21 24 L32 27 L43 24 L48 12" stroke={ink} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="32" cy="21" r="4" fill={ink} />
          <path d="M26 27 L38 27 L34.5 41 L29.5 41 Z" fill={fill} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
          <path d="M30 41 L29 53 M34 41 L35 53" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          <path d="M53 26 L53 18 M50.5 20.5 L53 18 L55.5 20.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );

    case 'back_chinups':
      return (
        <g>
          <line x1="14" y1="12" x2="50" y2="12" stroke={machine} strokeWidth="3.2" strokeLinecap="round" />
          {/* Narrow underhand chin-up grip */}
          <path d="M26 12 L24 23 L32 27 L40 23 L38 12" stroke={ink} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="26" cy="12" r="2.2" fill={accent} />
          <circle cx="38" cy="12" r="2.2" fill={accent} />
          <circle cx="32" cy="21" r="4" fill={ink} />
          <path d="M28 27 L36 27 L34 42 L30 42 Z" fill={fill} opacity="0.65" stroke={ink} strokeWidth="2" strokeLinejoin="round" />
          <path d="M30 42 L29 53 M34 42 L35 53" stroke={ink} strokeWidth="3" strokeLinecap="round" />
        </g>
      );

    case 'back_assisted_pullups':
      return (
        <g>
          {/* Gravitron side frame & knee platform */}
          <path d="M14 12 L50 12 M14 12 L14 54 M50 12 L50 54" stroke={machine} strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.65" />
          {/* Counterweight knee pad */}
          <rect x="22" y="42" width="20" height="5" rx="2.5" fill={fill} stroke={accent} strokeWidth="1.6" />
          <path d="M32 53 L32 47" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          {/* Person kneeling on pad */}
          <circle cx="32" cy="21" r="3.6" fill={ink} />
          <path d="M22 12 L24 23 L32 26 L40 23 L42 12" stroke={ink} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M32 26 L32 41" stroke={ink} strokeWidth="3.4" strokeLinecap="round" />
        </g>
      );

    case 'back_lat_pulldown_wide':
      return (
        <g>
          <line x1="32" y1="7" x2="32" y2="17" stroke={accent} strokeWidth="1.8" strokeDasharray="2 2" />
          {/* Wide bent lat-bar */}
          <path d="M12 20 L18 17 L46 17 L52 20" stroke={ink} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="32" cy="25" r="3.9" fill={ink} />
          <path d="M16 19 L22 30 L32 32 L42 30 L48 19" stroke={ink} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M27 31 L37 31 L34.5 44 L29.5 44 Z" fill={fill} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
          <line x1="22" y1="46" x2="42" y2="46" stroke={machine} strokeWidth="3.5" strokeLinecap="round" />
          <line x1="32" y1="46" x2="32" y2="54" stroke={machine} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M55 24 L55 34 M52.5 31.5 L55 34 L57.5 31.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );

    case 'back_lat_pulldown_close':
      return (
        <g>
          <line x1="32" y1="7" x2="32" y2="17" stroke={accent} strokeWidth="1.8" strokeDasharray="2 2" />
          {/* Compact V-handle */}
          <path d="M26 22 L32 16 L38 22" stroke={accent} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="32" cy="26" r="3.8" fill={ink} />
          {/* Elbows tucked tight */}
          <path d="M27 22 L25 34 L32 33 L39 34 L37 22" stroke={ink} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M32 31 L32 45" stroke={ink} strokeWidth="3.6" strokeLinecap="round" />
          <line x1="22" y1="47" x2="42" y2="47" stroke={machine} strokeWidth="3.5" strokeLinecap="round" />
          <line x1="32" y1="47" x2="32" y2="54" stroke={machine} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="32" cy="37" r="3.5" fill={fill} opacity="0.85" />
        </g>
      );

    case 'back_lat_pulldown_reverse':
      return (
        <g>
          <line x1="32" y1="7" x2="32" y2="17" stroke={accent} strokeWidth="1.8" strokeDasharray="2 2" />
          {/* Medium straight bar with highlighted underhand palms */}
          <line x1="21" y1="18" x2="43" y2="18" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="24" cy="18" r="2.6" fill={fill} stroke={accent} strokeWidth="1.4" />
          <circle cx="40" cy="18" r="2.6" fill={fill} stroke={accent} strokeWidth="1.4" />
          <circle cx="32" cy="26" r="3.8" fill={ink} />
          <path d="M24 20 L25 32 L32 33 L39 32 L40 20" stroke={ink} strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M32 32 L32 45" stroke={ink} strokeWidth="3.4" strokeLinecap="round" />
          <line x1="22" y1="47" x2="42" y2="47" stroke={machine} strokeWidth="3.5" strokeLinecap="round" />
          <line x1="32" y1="47" x2="32" y2="54" stroke={machine} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );

    case 'back_straight_arm_pulldown':
      return (
        <g>
          {/* Photo 1: Standing cable straight-arm pullover at high pulley tower */}
          <rect x="9" y="10" width="5.5" height="44" rx="2.2" fill={machine} opacity="0.5" />
          <circle cx="14" cy="12" r="2.8" fill={accent} />
          {/* High cable angling down to straight bar */}
          <line x1="15" y1="13" x2="27" y2="23" stroke={accent} strokeWidth="1.8" strokeDasharray="2.5 2" />
          {/* Standing person leaning slightly forward at hips */}
          <circle cx="43" cy="21" r="3.9" fill={ink} />
          <path d="M40 25 L48 37 L45 53 M48 37 L51 53" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Lat highlight */}
          <ellipse cx="44.5" cy="31.5" rx="2.6" ry="4.5" transform="rotate(-24 44.5 31.5)" fill={fill} opacity="0.9" />
          {/* Extended STRAIGHT arms reaching high to grip cable bar */}
          <path d="M41 26 L26 22" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          <circle cx="26" cy="22" r="3" fill={fill} stroke={accent} strokeWidth="1.6" />
          {/* Wide downward sweeping pullover arc toward thighs */}
          <path d="M22 28 Q22 41 36 45" stroke={accent} strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M33 42.5 L36.5 45 L33.5 47.5" stroke={accent} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );

    case 'back_seated_cable_row':
      return (
        <g>
          {/* Low pulley tower */}
          <rect x="8" y="24" width="5" height="25" rx="2" fill={machine} opacity="0.65" />
          <line x1="13" y1="36" x2="29" y2="35" stroke={accent} strokeWidth="1.9" strokeDasharray="2.5 2" />
          <line x1="19" y1="47" x2="53" y2="47" stroke={machine} strokeWidth="3.4" strokeLinecap="round" />
          {/* Seated rower pulling close V-handle to WAIST */}
          <circle cx="42" cy="20" r="4" fill={ink} />
          <path d="M41 25 L39 42 L22 44 L17 38" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M40 29 L33 35 L27 35" stroke={ink} strokeWidth="2.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Close handle at waist */}
          <rect x="24" y="32" width="5.5" height="6.5" rx="2" fill={fill} stroke={accent} strokeWidth="1.5" />
          <path d="M47 34 L54 34 M51.5 31.5 L54 34 L51.5 36.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );

    case 'back_seated_cable_row_wide':
      return (
        <g>
          {/* Top-down / front perspective highlighting WIDE horizontal bar pulled to upper chest */}
          <line x1="32" y1="9" x2="32" y2="24" stroke={accent} strokeWidth="1.8" strokeDasharray="2.5 2" />
          <rect x="27" y="7" width="10" height="4" rx="2" fill={machine} />
          {/* Wide horizontal bar */}
          <line x1="11" y1="25" x2="53" y2="25" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="15" cy="25" r="2.6" fill={fill} stroke={accent} strokeWidth="1.5" />
          <circle cx="49" cy="25" r="2.6" fill={fill} stroke={accent} strokeWidth="1.5" />
          {/* Wide flared elbows pulling back */}
          <circle cx="32" cy="37" r="4.2" fill={ink} />
          <path d="M15 26 L18 41 L28 43 L36 43 L46 41 L49 26" stroke={ink} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Upper back highlight */}
          <rect x="25" y="42" width="14" height="7" rx="3.5" fill={fill} stroke={accent} strokeWidth="1.4" />
          <path d="M32 51 L32 56 M29.5 53.5 L32 56 L34.5 53.5" stroke={accent} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );

    case 'back_hammer_row':
      return (
        <g>
          {/* Chest-supported Hammer lever machine */}
          <line x1="26" y1="24" x2="26" y2="45" stroke={machine} strokeWidth="4.5" strokeLinecap="round" opacity="0.6" />
          <line x1="20" y1="46" x2="42" y2="46" stroke={machine} strokeWidth="3.5" strokeLinecap="round" />
          {/* Lever arm & plate on left */}
          <path d="M14 21 L25 32 L14 42" stroke={machine} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <circle cx="14" cy="39" r="5" fill={fill} stroke={accent} strokeWidth="1.7" />
          {/* Person leaning chest onto pad, pulling lever back */}
          <circle cx="33" cy="18" r="4" fill={ink} />
          <path d="M32 23 L31 41 L37 44 L38 54" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M32 28 L43 32 L25 31" stroke={ink} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M47 32 L54 32 M51.5 29.5 L54 32 L51.5 34.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );

    case 'back_barbell_row':
      return (
        <g>
          <circle cx="45" cy="20" r="4" fill={ink} />
          <path d="M41 23 L24 31 L19 42 L22 53" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M24 31 L28 43 L27 53" stroke={ink} strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.6" />
          <path d="M36 26 L34 38 L37 44" stroke={ink} strokeWidth="2.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Large barbell plate */}
          <circle cx="38" cy="45" r="6.5" fill={fill} stroke={accent} strokeWidth="2" />
          <circle cx="38" cy="45" r="2" fill={ink} />
          <path d="M49 41 L49 32 M46.5 34.5 L49 32 L51.5 34.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );

    case 'back_tbar_row':
      return (
        <g>
          {/* Anchored landmine T-bar shaft angled from floor */}
          <circle cx="12" cy="51" r="3" fill={machine} />
          <line x1="12" y1="51" x2="46" y2="33" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />
          <rect x="40" y="29" width="5.5" height="13" rx="2.5" transform="rotate(-28 42.5 35.5)" fill={fill} stroke={accent} strokeWidth="1.6" />
          {/* Lifter straddling T-bar */}
          <circle cx="44" cy="16" r="3.8" fill={ink} />
          <path d="M40 19 L27 29 L24 41 L25 52 M27 29 L33 41 L32 52" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M36 23 L37 36" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />
        </g>
      );

    case 'back_dumbbell_row_one_arm':
      return (
        <g>
          <rect x="13" y="37" width="26" height="4" rx="2" fill={machine} opacity="0.5" />
          <line x1="17" y1="41" x2="17" y2="53" stroke={machine} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="35" y1="41" x2="35" y2="53" stroke={machine} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="45" cy="21" r="4" fill={ink} />
          <path d="M41 24 L25 27 L27 36 M25 27 L17 42 L15 53" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M38 25 L36 37" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M37 26 L45 34 L44 44" stroke={ink} strokeWidth="2.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x="39" y="43" width="10" height="5" rx="2.5" fill={fill} stroke={accent} strokeWidth="1.5" />
        </g>
      );

    case 'back_deadlift':
      return (
        <g>
          <line x1="9" y1="53" x2="55" y2="53" stroke={machine} strokeWidth="2" strokeLinecap="round" opacity="0.45" />
          {/* Narrow classic stance */}
          <circle cx="32" cy="16" r="4" fill={ink} />
          <path d="M32 21 L32 35 M32 35 L27 45 L27 52 M32 35 L37 45 L37 52" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Arms outside knees */}
          <path d="M24 23 L23 42 M40 23 L41 42" stroke={ink} strokeWidth="2.7" strokeLinecap="round" />
          <line x1="11" y1="43" x2="53" y2="43" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
          <rect x="11" y="34" width="5.5" height="18" rx="2.5" fill={fill} stroke={accent} strokeWidth="1.6" />
          <rect x="47.5" y="34" width="5.5" height="18" rx="2.5" fill={fill} stroke={accent} strokeWidth="1.6" />
        </g>
      );

    case 'back_sumo_deadlift':
      return (
        <g>
          <line x1="9" y1="53" x2="55" y2="53" stroke={machine} strokeWidth="2" strokeLinecap="round" opacity="0.45" />
          {/* VERY WIDE sumo legs, arms INSIDE knees */}
          <circle cx="32" cy="17" r="4" fill={ink} />
          <path d="M32 22 L32 34 M32 34 L19 42 L17 52 M32 34 L45 42 L47 52" stroke={ink} strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Narrow hands inside legs */}
          <path d="M29 24 L28 42 M35 24 L36 42" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="10" y1="43" x2="54" y2="43" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
          <rect x="10" y="34" width="5" height="18" rx="2.2" fill={fill} stroke={accent} strokeWidth="1.6" />
          <rect x="49" y="34" width="5" height="18" rx="2.2" fill={fill} stroke={accent} strokeWidth="1.6" />
        </g>
      );

    case 'back_hyperextension':
      return (
        <g>
          {/* 45 deg Roman chair */}
          <line x1="16" y1="53" x2="36" y2="33" stroke={machine} strokeWidth="3.2" strokeLinecap="round" />
          <line x1="18" y1="53" x2="46" y2="53" stroke={machine} strokeWidth="2.5" strokeLinecap="round" />
          <rect x="29" y="33" width="9" height="4.5" rx="2" transform="rotate(-45 33.5 35)" fill={fill} stroke={accent} strokeWidth="1.3" />
          {/* Person extending lower back */}
          <circle cx="49" cy="20" r="4" fill={ink} />
          <path d="M45 23 L31 35 L19 49" stroke={ink} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M42 26 L47 32" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M45 11 Q52 14 54 22" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'back_shrugs_barbell':
      return (
        <g>
          <circle cx="32" cy="16" r="4.2" fill={ink} />
          {/* Highlighted traps */}
          <path d="M24 24 Q32 20 40 24 L38 40 L26 40 Z" fill={fill} opacity="0.7" stroke={ink} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M24 25 L23 42 M40 25 L41 42" stroke={ink} strokeWidth="2.7" strokeLinecap="round" />
          {/* Long barbell across front */}
          <line x1="11" y1="43" x2="53" y2="43" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
          <rect x="11" y="37" width="4.5" height="12" rx="2" fill={fill} stroke={accent} strokeWidth="1.5" />
          <rect x="48.5" y="37" width="4.5" height="12" rx="2" fill={fill} stroke={accent} strokeWidth="1.5" />
          {/* Up arrows */}
          <path d="M20 19 L20 12 M18 14.5 L20 12 L22 14.5" stroke={accent} strokeWidth="1.7" strokeLinecap="round" fill="none" />
          <path d="M44 19 L44 12 M42 14.5 L44 12 L46 14.5" stroke={accent} strokeWidth="1.7" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'back_shrugs_dumbbell':
      return (
        <g>
          <circle cx="32" cy="16" r="4.2" fill={ink} />
          <path d="M24 24 Q32 20 40 24 L37 42 L27 42 Z" fill={fill} opacity="0.7" stroke={ink} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M24 26 L20 44 M40 26 L44 44" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />
          {/* Two side dumbbells */}
          <rect x="14" y="42" width="10" height="5.5" rx="2.5" fill={fill} stroke={accent} strokeWidth="1.5" />
          <rect x="40" y="42" width="10" height="5.5" rx="2.5" fill={fill} stroke={accent} strokeWidth="1.5" />
          <path d="M18 20 L18 13 M16 15.5 L18 13 L20 15.5" stroke={accent} strokeWidth="1.7" strokeLinecap="round" fill="none" />
          <path d="M46 20 L46 13 M44 15.5 L46 13 L48 15.5" stroke={accent} strokeWidth="1.7" strokeLinecap="round" fill="none" />
        </g>
      );

    default:
      return null;
  }
}
