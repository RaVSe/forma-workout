import React from 'react';
import type { ArtPalette } from './chestBackArt';

export function renderCoreCardioArt(key: string, p: ArtPalette): React.ReactNode | null {
  const { ink, machine, accent, fill } = p;

  switch (key) {
    // ==================== CORE (11) ====================
    case 'core_seated_cable_crunch':
      return (
        <g>
          {/* Photo 4: Seated cable crunch with shoulder harness straps from high pulley behind */}
          <line x1="12" y1="10" x2="12" y2="54" stroke={machine} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="13" cy="13" r="2.6" fill={accent} />
          {/* Seat backrest & bench + ankle lock rollers */}
          <path d="M19 20 L19 42 L37 42" stroke={machine} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.52" />
          <line x1="27" y1="42" x2="27" y2="54" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="45" cy="49" r="3.2" fill={machine} opacity="0.65" />
          {/* High cable angling from pulley to shoulder harness straps */}
          <line x1="14" y1="14" x2="30" y2="23" stroke={accent} strokeWidth="1.8" strokeDasharray="2.5 2" />
          {/* Seated person crunching forward holding shoulder straps at chest */}
          <circle cx="36" cy="21" r="3.9" fill={ink} />
          <path d="M33 25 Q26 32 25 40 L39 40 L43 52" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Wide harness strap over shoulder held by hands */}
          <path d="M30 23 L35 30 L31 32" stroke={accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Abs highlight */}
          <ellipse cx="32" cy="36" rx="3.4" ry="4" fill={fill} stroke={accent} strokeWidth="1.3" />
          {/* Forward-down crunch arc */}
          <path d="M44 20 Q50 26 48 34" stroke={accent} strokeWidth="1.9" strokeLinecap="round" fill="none" />
          <path d="M45.5 32 L48 34.5 L50.5 31.5" stroke={accent} strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'core_machine_crunch':
      return (
        <g>
          {/* Seated weighted Ab Crunch Machine with weight stack & chest pad */}
          <rect x="10" y="19" width="6" height="29" rx="2" fill={fill} stroke={accent} strokeWidth="1.4" />
          <line x1="20" y1="45" x2="39" y2="45" stroke={machine} strokeWidth="3.6" strokeLinecap="round" />
          <line x1="29" y1="45" x2="29" y2="54" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          {/* Overhead crunch handle */}
          <path d="M16 22 L30 16 L36 22" stroke={machine} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          {/* Curled seated figure crunching forward */}
          <circle cx="34" cy="21" r="3.9" fill={ink} />
          <path d="M32 25 Q26 33 27 41 L39 42 L43 53" stroke={ink} strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M31 27 L36 21" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
          {/* Abs highlight */}
          <ellipse cx="32" cy="35" rx="3.2" ry="4.5" fill={fill} stroke={accent} strokeWidth="1.3" />
          <path d="M44 23 Q48 29 44 35" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'core_crunch':
      return (
        <g>
          <line x1="9" y1="49" x2="55" y2="49" stroke={machine} strokeWidth="2.2" strokeLinecap="round" opacity="0.5" />
          <circle cx="20" cy="27" r="4" fill={ink} />
          <path d="M23 31 Q28 44 37 45 L45 34 L50 48" stroke={ink} strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M23 32 L32 30" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="31" cy="41" rx="4.5" ry="2.5" fill={fill} stroke={accent} strokeWidth="1.4" />
        </g>
      );

    case 'core_decline_crunch':
      return (
        <g>
          {/* Steep Roman decline bench */}
          <path d="M14 48 L46 28 L52 36" stroke={machine} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.55" />
          <line x1="45" y1="30" x2="45" y2="53" stroke={machine} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="22" cy="28" r="3.8" fill={ink} />
          <path d="M24 32 Q31 38 45 26 L51 35" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="32" cy="34" r="3" fill={fill} stroke={accent} strokeWidth="1.4" />
        </g>
      );

    case 'core_cable_crunch':
      return (
        <g>
          {/* Kneeling cable prayer crunch */}
          <line x1="12" y1="10" x2="12" y2="53" stroke={machine} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="12" y1="14" x2="29" y2="30" stroke={accent} strokeWidth="1.8" strokeDasharray="2.5 2" />
          <line x1="16" y1="51" x2="52" y2="51" stroke={machine} strokeWidth="2" opacity="0.45" />
          {/* Kneeling curled person */}
          <circle cx="28" cy="31" r="3.8" fill={ink} />
          <path d="M31 33 Q40 31 41 42 L35 50 L49 50" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="29" cy="27" r="2.6" fill={fill} stroke={accent} strokeWidth="1.4" />
          <path d="M23 37 L23 45 M20.5 42.5 L23 45 L25.5 42.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'core_hanging_leg_raise':
      return (
        <g>
          <line x1="16" y1="11" x2="40" y2="11" stroke={machine} strokeWidth="3" strokeLinecap="round" />
          <path d="M23 11 L24 22 M31 11 L29 22" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="26" cy="21" r="3.8" fill={ink} />
          <path d="M26 26 L26 42 L49 38" stroke={ink} strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="26" cy="37" r="3.2" fill={fill} />
          <path d="M40 50 Q47 47 49 42" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'core_captains_chair':
      return (
        <g>
          {/* Captain's chair backrest + arm pads */}
          <line x1="18" y1="15" x2="18" y2="54" stroke={machine} strokeWidth="3.2" strokeLinecap="round" />
          <rect x="19" y="27" width="13" height="4" rx="2" fill={fill} stroke={accent} strokeWidth="1.3" />
          <circle cx="25" cy="18" r="3.8" fill={ink} />
          <path d="M24 23 L24 41 L38 35 L42 46" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M46 44 Q48 37 42 33" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'core_lying_leg_raise':
      return (
        <g>
          <line x1="9" y1="49" x2="55" y2="49" stroke={machine} strokeWidth="2.2" strokeLinecap="round" opacity="0.5" />
          {/* Lying flat on floor raising straight legs up to 75 deg */}
          <circle cx="16" cy="43" r="3.8" fill={ink} />
          <path d="M20 45 L37 45 L46 20" stroke={ink} strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <ellipse cx="32" cy="44" rx="4.5" ry="2.4" fill={fill} stroke={accent} strokeWidth="1.3" />
          <path d="M51 39 Q53 29 48 22" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'core_plank':
      return (
        <g>
          <line x1="9" y1="48" x2="55" y2="48" stroke={machine} strokeWidth="2.2" strokeLinecap="round" opacity="0.5" />
          <circle cx="48" cy="30" r="3.8" fill={ink} />
          <path d="M44 33 L15 39 L12 47" stroke={ink} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M41 34 L41 46 L49 46" stroke={ink} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x="25" y="34" width="12" height="4.8" rx="2.3" fill={fill} stroke={accent} strokeWidth="1.4" />
        </g>
      );

    case 'core_ab_wheel':
      return (
        <g>
          <line x1="9" y1="49" x2="55" y2="49" stroke={machine} strokeWidth="2.2" strokeLinecap="round" opacity="0.5" />
          <circle cx="38" cy="25" r="3.8" fill={ink} />
          <path d="M35 29 L16 40 L20 48" stroke={ink} strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M34 30 L47 43" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="48" cy="44" r="5.2" fill={fill} stroke={accent} strokeWidth="1.8" />
          <circle cx="48" cy="44" r="1.6" fill={ink} />
        </g>
      );

    case 'core_russian_twist':
      return (
        <g>
          <line x1="11" y1="50" x2="53" y2="50" stroke={machine} strokeWidth="2" strokeLinecap="round" opacity="0.45" />
          <circle cx="24" cy="21" r="4" fill={ink} />
          <path d="M26 26 L32 43 L44 36 L49 43" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M28 30 L39 29" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="40" cy="28" r="4.4" fill={fill} stroke={accent} strokeWidth="1.6" />
          <path d="M34 18 Q41 16 47 21" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    // ==================== CALVES & FOREARMS (5) ====================
    case 'calves_standing_raise':
      return (
        <g>
          {/* Photo 2: Standing Calf Raise Machine with weight stack, shoulder pads, grips, and raised step */}
          <line x1="13" y1="12" x2="13" y2="53" stroke={machine} strokeWidth="2.8" strokeLinecap="round" />
          <rect x="16" y="30" width="9" height="19" rx="2" fill={machine} opacity="0.4" />
          {/* Top lever arm & shoulder pads */}
          <path d="M13 15 L39 18" stroke={machine} strokeWidth="3" strokeLinecap="round" />
          <rect x="31" y="16.5" width="11" height="4.5" rx="2.2" fill={fill} stroke={accent} strokeWidth="1.5" />
          {/* Raised foot block on bottom */}
          <rect x="33" y="48" width="12" height="5.5" rx="2" fill={machine} opacity="0.6" />
          <line x1="10" y1="53" x2="50" y2="53" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          {/* Standing person facing left holding front handles, rising onto tiptoes */}
          <circle cx="38" cy="12" r="3.5" fill={ink} />
          <path d="M38 20 L38 34 L39 45 L35 48" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Arms gripping front handles */}
          <path d="M37 22 L27 21 L24 16" stroke={ink} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Highlighted calf muscle on back of lower leg */}
          <ellipse cx="42" cy="40" rx="3.4" ry="5.5" fill={fill} stroke={accent} strokeWidth="1.5" />
          {/* Upward raise arrow */}
          <path d="M52 38 L52 24 M49.5 27 L52 24 L54.5 27" stroke={accent} strokeWidth="2" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'calves_seated_raise':
      return (
        <g>
          {/* Seated calf raise machine with knee pad & foot block */}
          <line x1="15" y1="39" x2="29" y2="39" stroke={machine} strokeWidth="3.5" strokeLinecap="round" />
          <rect x="38" y="49" width="14" height="5" rx="2" fill={machine} opacity="0.5" />
          <circle cx="22" cy="18" r="3.8" fill={ink} />
          <path d="M22 23 L22 36 L39 36 L42 49" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Knee weight pad */}
          <rect x="33" y="29" width="11" height="5" rx="2.5" fill={fill} stroke={accent} strokeWidth="1.6" />
          <path d="M49 38 L49 28 M46.5 30.5 L49 28 L51.5 30.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'calves_leg_press_raise':
      return (
        <g>
          {/* Close-up of toes pressing bottom edge of angled leg press platform */}
          <line x1="39" y1="14" x2="53" y2="34" stroke={machine} strokeWidth="4.2" strokeLinecap="round" />
          <path d="M13 42 L34 37 L44 31" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Calf muscle + toe push highlight */}
          <ellipse cx="27" cy="42" rx="6" ry="3.4" fill={fill} stroke={accent} strokeWidth="1.5" />
          <circle cx="46" cy="30" r="3.8" fill={fill} stroke={accent} strokeWidth="1.6" />
          <path d="M45 20 L53 16" stroke={accent} strokeWidth="1.9" strokeLinecap="round" />
        </g>
      );

    case 'forearms_wrist_curl':
      return (
        <g>
          <rect x="11" y="39" width="29" height="4.5" rx="2.2" fill={machine} opacity="0.5" />
          <path d="M13 35 L38 35 L47 28" stroke={ink} strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="48" cy="27" r="5.2" fill={fill} stroke={accent} strokeWidth="1.8" />
          <circle cx="48" cy="27" r="1.7" fill={ink} />
          <path d="M46 41 Q53 37 53 31" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'forearms_farmers_walk':
      return (
        <g>
          {/* Walking stride carrying heavy suitcase handles */}
          <circle cx="32" cy="14" r="4" fill={ink} />
          <path d="M32 19 L32 35 M32 35 L25 52 M32 35 L40 52" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M28 22 L19 36 M36 22 L45 36" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />
          <rect x="13" y="36" width="12" height="7" rx="3" fill={fill} stroke={accent} strokeWidth="1.6" />
          <rect x="39" y="36" width="12" height="7" rx="3" fill={fill} stroke={accent} strokeWidth="1.6" />
        </g>
      );

    // ==================== CARDIO (8) ====================
    case 'cardio_treadmill_run':
      return (
        <g>
          {/* Flat treadmill + dynamic runner */}
          <path d="M11 49 L48 49 M44 49 L49 22 L43 22" stroke={machine} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="32" cy="17" r="3.8" fill={ink} />
          <path d="M31 22 L28 33 L37 39 L34 46 M28 33 L19 39 L16 45" stroke={ink} strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M30 25 L38 28 M30 25 L22 28" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="10" y1="24" x2="17" y2="24" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
          <line x1="8" y1="29" x2="15" y2="29" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );

    case 'cardio_treadmill_incline_walk':
      return (
        <g>
          {/* STEEP inclined treadmill deck */}
          <path d="M12 51 L48 37 M46 38 L50 18 L43 18" stroke={machine} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M12 51 L48 37 L48 51 Z" fill={fill} opacity="0.45" />
          {/* Uphill walker */}
          <circle cx="31" cy="18" r="3.8" fill={ink} />
          <path d="M30 23 L29 34 L35 41 M29 34 L22 45" stroke={ink} strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M31 26 L41 25" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M15 36 L25 31 M21.5 30 L25.5 31 L24 34.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'cardio_stationary_bike':
      return (
        <g>
          <circle cx="44" cy="43" r="8.5" fill={fill} stroke={accent} strokeWidth="2" />
          <circle cx="44" cy="43" r="2.2" fill={ink} />
          <path d="M17 49 L44 43 M26 47 L29 31 M24 31 L34 31 M44 43 L40 23 L46 21" stroke={ink} strokeWidth="2.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <line x1="13" y1="50" x2="36" y2="50" stroke={machine} strokeWidth="2.6" strokeLinecap="round" />
        </g>
      );

    case 'cardio_elliptical':
      return (
        <g>
          <ellipse cx="42" cy="44" rx="8.5" ry="6" fill={fill} stroke={accent} strokeWidth="1.9" />
          <path d="M14 50 L49 50 M42 44 L46 17 M28 18 L34 45 M19 44 L42 44" stroke={ink} strokeWidth="2.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="25" cy="23" r="3.4" fill={machine} />
        </g>
      );

    case 'cardio_rowing':
      return (
        <g>
          <circle cx="16" cy="40" r="7" fill={fill} stroke={accent} strokeWidth="1.9" />
          <line x1="22" y1="45" x2="54" y2="45" stroke={machine} strokeWidth="3" strokeLinecap="round" />
          <circle cx="43" cy="20" r="3.9" fill={ink} />
          <path d="M41 25 L36 39 L24 41" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M39 29 L29 33" stroke={ink} strokeWidth="2.7" strokeLinecap="round" />
          <line x1="16" y1="36" x2="29" y2="33" stroke={accent} strokeWidth="1.8" />
        </g>
      );

    case 'cardio_stairmaster':
      return (
        <g>
          <path d="M13 50 L23 50 L23 42 L33 42 L33 34 L43 34 L43 26 L53 26" stroke={machine} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="31" cy="14" r="3.9" fill={ink} />
          <path d="M31 19 L30 32 L38 35 L38 33 M30 32 L25 40 L20 41" stroke={ink} strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M17 28 L24 21 M20 21 L24 21 L24 25" stroke={accent} strokeWidth="1.9" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'cardio_kettlebell_swing':
      return (
        <g>
          <circle cx="23" cy="18" r="4" fill={ink} />
          <path d="M23 23 L21 37 L17 52 M21 37 L27 52" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M24 27 L42 29" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M43 25 A3.2 3.2 0 0 1 49 25" stroke={ink} strokeWidth="2" fill="none" />
          <circle cx="46" cy="31.5" r="5.3" fill={fill} stroke={accent} strokeWidth="1.8" />
          <path d="M37 46 Q46 43 50 38" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'cardio_jump_rope':
      return (
        <g>
          <path d="M16 31 Q12 10 32 9 Q52 10 48 31" stroke={accent} strokeWidth="1.9" strokeDasharray="3 2.5" fill="none" />
          <circle cx="32" cy="19" r="3.9" fill={ink} />
          <path d="M32 24 L32 39 L29 48 M32 39 L35 48" stroke={ink} strokeWidth="3.1" strokeLinecap="round" />
          <path d="M32 27 L19 31 M32 27 L45 31" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="18" cy="31" r="2.3" fill={fill} stroke={accent} strokeWidth="1.4" />
          <circle cx="46" cy="31" r="2.3" fill={fill} stroke={accent} strokeWidth="1.4" />
        </g>
      );

    default:
      return null;
  }
}
