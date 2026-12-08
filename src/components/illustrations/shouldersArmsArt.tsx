import React from 'react';
import type { ArtPalette } from './chestBackArt';

export function renderShouldersArmsArt(key: string, p: ArtPalette): React.ReactNode | null {
  const { ink, machine, accent, fill } = p;

  switch (key) {
    // ==================== SHOULDERS (12) ====================
    case 'shoulders_ohp_barbell':
      return (
        <g>
          {/* Standing overhead barbell press */}
          <line x1="10" y1="13" x2="54" y2="13" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
          <rect x="11" y="8" width="5" height="10" rx="2" fill={fill} stroke={accent} strokeWidth="1.5" />
          <rect x="48" y="8" width="5" height="10" rx="2" fill={fill} stroke={accent} strokeWidth="1.5" />
          <path d="M22 13 L25 27 M42 13 L39 27" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="32" cy="23" r="4" fill={ink} />
          <path d="M26 28 L38 28 L35 42 L29 42 Z" fill={fill} opacity="0.45" stroke={ink} strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M29 42 L28 54 M35 42 L36 54" stroke={ink} strokeWidth="3" strokeLinecap="round" />
        </g>
      );

    case 'shoulders_seated_barbell_press':
      return (
        <g>
          {/* Upright seated backrest behind barbell press */}
          <path d="M22 28 L22 46 L42 46" stroke={machine} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.5" />
          <line x1="32" y1="46" x2="32" y2="54" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="11" y1="13" x2="53" y2="13" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
          <rect x="12" y="8" width="4.5" height="10" rx="2" fill={fill} stroke={accent} strokeWidth="1.5" />
          <rect x="47.5" y="8" width="4.5" height="10" rx="2" fill={fill} stroke={accent} strokeWidth="1.5" />
          <path d="M23 13 L26 28 M41 13 L38 28" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="32" cy="24" r="3.9" fill={ink} />
          <path d="M32 29 L32 43" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );

    case 'shoulders_dumbbell_press':
      return (
        <g>
          {/* Seated bench */}
          <line x1="21" y1="46" x2="43" y2="46" stroke={machine} strokeWidth="3.5" strokeLinecap="round" />
          <line x1="32" y1="46" x2="32" y2="54" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          {/* Two independent dumbbells pressing overhead */}
          <rect x="13" y="10" width="10" height="5.5" rx="2.5" fill={fill} stroke={accent} strokeWidth="1.5" />
          <rect x="41" y="10" width="10" height="5.5" rx="2.5" fill={fill} stroke={accent} strokeWidth="1.5" />
          <path d="M18 16 L22 29 L28 30 M46 16 L42 29 L36 30" stroke={ink} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="32" cy="24" r="4" fill={ink} />
          <path d="M32 29 L32 44" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M24 10 L28 7 M40 10 L36 7" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );

    case 'shoulders_arnold_press':
      return (
        <g>
          <circle cx="32" cy="23" r="4" fill={ink} />
          <path d="M32 28 L32 45" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
          <line x1="22" y1="47" x2="42" y2="47" stroke={machine} strokeWidth="3.4" strokeLinecap="round" />
          {/* One dumbbell rotating from front, one high overhead */}
          <path d="M27 30 L21 25 L23 16 M37 30 L45 27 L41 20" stroke={ink} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x="18" y="11" width="10" height="5" rx="2.5" fill={fill} stroke={accent} strokeWidth="1.5" />
          <rect x="37" y="17" width="9" height="5" rx="2.5" fill={fill} stroke={accent} strokeWidth="1.5" />
          {/* Signature Arnold rotation arc */}
          <path d="M39 11 Q49 11 49 20" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <path d="M46.5 18 L49 20.5 L51.5 18" stroke={accent} strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'shoulders_machine_press':
      return (
        <g>
          {/* Side-view upright shoulder press lever machine */}
          <path d="M16 17 L16 44 L34 44" stroke={machine} strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.55" />
          <line x1="24" y1="44" x2="24" y2="54" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          {/* Overhead curved lever arm */}
          <path d="M14 26 L44 17 L48 17" stroke={machine} strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <circle cx="24" cy="21" r="3.9" fill={ink} />
          <path d="M24 26 L24 41 L35 42 L37 53" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M25 29 L38 25 L43 17" stroke={ink} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="43" cy="17" r="3.5" fill={fill} stroke={accent} strokeWidth="1.6" />
          <path d="M51 22 L51 12 M48.5 14.5 L51 12 L53.5 14.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'shoulders_lateral_raise':
      return (
        <g>
          <circle cx="32" cy="17" r="4" fill={ink} />
          <path d="M32 22 L32 40 M32 40 L27 53 M32 40 L37 53" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M13 27 L51 27" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          <rect x="8.5" y="23.5" width="7" height="7" rx="2.5" fill={fill} stroke={accent} strokeWidth="1.5" />
          <rect x="48.5" y="23.5" width="7" height="7" rx="2.5" fill={fill} stroke={accent} strokeWidth="1.5" />
          <path d="M13 39 Q11 33 13 29" stroke={accent} strokeWidth="1.7" strokeLinecap="round" fill="none" />
          <path d="M51 39 Q53 33 51 29" stroke={accent} strokeWidth="1.7" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'shoulders_cable_lateral_raise':
      return (
        <g>
          {/* Single cable tower on left */}
          <line x1="12" y1="11" x2="12" y2="54" stroke={machine} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="12" y1="49" x2="50" y2="27" stroke={accent} strokeWidth="1.7" strokeDasharray="2.5 2" />
          <circle cx="12" cy="49" r="2.4" fill={accent} />
          {/* Standing person raising ONE arm out to right */}
          <circle cx="30" cy="17" r="4" fill={ink} />
          <path d="M30 22 L30 40 M30 40 L26 53 M30 40 L34 53" stroke={ink} strokeWidth="3.1" strokeLinecap="round" />
          <path d="M28 26 L13 28" stroke={machine} strokeWidth="2.3" strokeLinecap="round" />
          <path d="M32 26 L50 27" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          <circle cx="51" cy="27" r="3" fill={fill} stroke={accent} strokeWidth="1.5" />
        </g>
      );

    case 'shoulders_front_raise':
      return (
        <g>
          <circle cx="22" cy="16" r="4" fill={ink} />
          <path d="M22 21 L22 40 L19 53 M22 40 L26 53" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M23 25 L45 25" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          <circle cx="47" cy="25" r="4.5" fill={fill} stroke={accent} strokeWidth="1.6" />
          <path d="M34 42 Q44 39 47 31" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'shoulders_rear_delt_pec_deck':
      return (
        <g>
          {/* Seated facing pad, sweeping arms OUT & BACK (reverse butterfly) */}
          <rect x="28" y="25" width="8" height="17" rx="3" fill={machine} opacity="0.45" />
          <circle cx="32" cy="16" r="4" fill={ink} />
          {/* Arms swept wide backward */}
          <path d="M28 28 Q19 26 12 33" stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M36 28 Q45 26 52 33" stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none" />
          <circle cx="12" cy="34" r="3" fill={fill} stroke={accent} strokeWidth="1.5" />
          <circle cx="52" cy="34" r="3" fill={fill} stroke={accent} strokeWidth="1.5" />
          {/* Outward backward sweep arrows */}
          <path d="M24 44 Q16 44 12 39" stroke={accent} strokeWidth="1.9" strokeLinecap="round" fill="none" />
          <path d="M40 44 Q48 44 52 39" stroke={accent} strokeWidth="1.9" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'shoulders_bent_over_rear_delt':
      return (
        <g>
          <circle cx="45" cy="23" r="4" fill={ink} />
          <path d="M41 26 L25 32 L21 52 M25 32 L30 52" stroke={ink} strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M35 28 L45 16 M35 28 L24 17" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />
          <rect x="42" y="12" width="7" height="4.8" rx="2.2" fill={fill} stroke={accent} strokeWidth="1.5" />
          <rect x="19" y="13" width="7" height="4.8" rx="2.2" fill={fill} stroke={accent} strokeWidth="1.5" />
        </g>
      );

    case 'shoulders_face_pull':
      return (
        <g>
          {/* High pulley rope pulled straight toward head/face */}
          <line x1="12" y1="11" x2="12" y2="54" stroke={machine} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="12" y1="21" x2="36" y2="21" stroke={accent} strokeWidth="1.9" strokeDasharray="2.5 2" />
          <circle cx="45" cy="20" r="4" fill={ink} />
          <path d="M44 25 L41 39 L37 53 M41 39 L47 53" stroke={ink} strokeWidth="3.1" strokeLinecap="round" />
          {/* High elbows pulling rope toward forehead */}
          <path d="M42 27 L35 21 L39 17" stroke={ink} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="36" cy="21" r="2.8" fill={fill} stroke={accent} strokeWidth="1.5" />
          <path d="M22 14 L30 14 M27.5 11.5 L30 14 L27.5 16.5" stroke={accent} strokeWidth="1.7" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'shoulders_upright_row':
      return (
        <g>
          <circle cx="32" cy="15" r="4" fill={ink} />
          <path d="M32 20 L32 40 M32 40 L28 53 M32 40 L36 53" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M32 23 L19 21 L25 30 M32 23 L45 21 L39 30" stroke={ink} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <line x1="15" y1="30" x2="49" y2="30" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
          <rect x="15" y="26" width="4.5" height="8" rx="1.8" fill={fill} stroke={accent} strokeWidth="1.4" />
          <rect x="44.5" y="26" width="4.5" height="8" rx="1.8" fill={fill} stroke={accent} strokeWidth="1.4" />
        </g>
      );

    // ==================== BICEPS (9) ====================
    case 'biceps_barbell_curl':
      return (
        <g>
          {/* Side profile straight barbell curl */}
          <circle cx="24" cy="15" r="4" fill={ink} />
          <path d="M24 20 L24 40 L21 53 M24 40 L28 53" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M25 24 L26 36 L41 29" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="43" cy="28" r="6" fill={fill} stroke={accent} strokeWidth="1.9" />
          <circle cx="43" cy="28" r="1.9" fill={ink} />
          <path d="M39 43 Q47 39 47 34" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'biceps_ez_bar_curl':
      return (
        <g>
          {/* Front view clearly showing ZIGZAG EZ-bar */}
          <circle cx="32" cy="15" r="4" fill={ink} />
          <path d="M32 20 L32 39 M32 39 L28 53 M32 39 L36 53" stroke={ink} strokeWidth="3.1" strokeLinecap="round" />
          <path d="M27 24 L23 35 M37 24 L41 35" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />
          {/* Signature zigzag EZ bar */}
          <path d="M13 34 L21 34 L25 31 L32 35 L39 31 L43 34 L51 34" stroke={ink} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x="12" y="28" width="4.5" height="12" rx="2" fill={fill} stroke={accent} strokeWidth="1.5" />
          <rect x="47.5" y="28" width="4.5" height="12" rx="2" fill={fill} stroke={accent} strokeWidth="1.5" />
        </g>
      );

    case 'biceps_dumbbell_curl':
      return (
        <g>
          <circle cx="25" cy="16" r="4" fill={ink} />
          <path d="M25 21 L25 40 L22 53 M25 40 L29 53" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M26 25 L28 36 L41 26" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="32.5" cy="31" r="3.4" fill={fill} opacity="0.9" />
          <rect x="37" y="21" width="11" height="5.5" rx="2.6" transform="rotate(-28 42.5 23.5)" fill={fill} stroke={accent} strokeWidth="1.6" />
        </g>
      );

    case 'biceps_hammer_curl':
      return (
        <g>
          <circle cx="25" cy="16" r="4" fill={ink} />
          <path d="M25 21 L25 40 L22 53 M25 40 L29 53" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M26 25 L27 36 L41 31" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Prominent VERTICAL neutral-grip hammer dumbbell */}
          <rect x="39" y="22" width="6" height="15" rx="3" fill={fill} stroke={accent} strokeWidth="1.7" />
          <line x1="42" y1="26" x2="42" y2="33" stroke={ink} strokeWidth="2" strokeLinecap="round" />
          <path d="M49 39 Q51 32 48 25" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'biceps_preacher_ez':
      return (
        <g>
          {/* Classic angled Scott preacher bench pad */}
          <path d="M31 27 L43 39" stroke={machine} strokeWidth="5" strokeLinecap="round" opacity="0.6" />
          <line x1="36" y1="33" x2="36" y2="53" stroke={machine} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="15" y1="45" x2="29" y2="45" stroke={machine} strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="23" cy="20" r="3.8" fill={ink} />
          <path d="M23 25 L21 43 L29 47 L30 53" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M25 27 L38 35 L47 25" stroke={ink} strokeWidth="2.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="48" cy="24" r="4.2" fill={fill} stroke={accent} strokeWidth="1.6" />
        </g>
      );

    case 'biceps_machine_curl':
      return (
        <g>
          {/* Selectorized Bicep Curl Machine with weight stack on right + curved elbow pad */}
          <rect x="48" y="21" width="6" height="27" rx="2" fill={fill} stroke={accent} strokeWidth="1.4" />
          <line x1="15" y1="46" x2="30" y2="46" stroke={machine} strokeWidth="3.4" strokeLinecap="round" />
          <line x1="22" y1="46" x2="22" y2="54" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          <rect x="30" y="32" width="10" height="4.5" rx="2.2" transform="rotate(20 35 34)" fill={machine} opacity="0.65" />
          {/* Seated user curling machine handle inward */}
          <circle cx="21" cy="19" r="3.8" fill={ink} />
          <path d="M21 24 L21 43 L29 46 L30 54" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M23 27 L35 34 L34 22" stroke={ink} strokeWidth="2.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="34" cy="21" r="3" fill={fill} stroke={accent} strokeWidth="1.6" />
          <path d="M43 29 Q41 21 36 18" stroke={accent} strokeWidth="1.7" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'biceps_incline_dumbbell_curl':
      return (
        <g>
          {/* 45 deg reclined bench, arm hanging BEHIND torso */}
          <path d="M16 24 L31 43 L44 43" stroke={machine} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.55" />
          <line x1="22" y1="34" x2="22" y2="54" stroke={machine} strokeWidth="2.3" strokeLinecap="round" />
          <line x1="41" y1="43" x2="41" y2="54" stroke={machine} strokeWidth="2.3" strokeLinecap="round" />
          <circle cx="22" cy="21" r="3.8" fill={ink} />
          <path d="M25 25 L33 39 L44 41 L47 53" stroke={ink} strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Arm hanging back and curling up */}
          <path d="M27 28 L25 40 L36 35" stroke={ink} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="37" cy="34" r="3.5" fill={fill} stroke={accent} strokeWidth="1.6" />
        </g>
      );

    case 'biceps_concentration_curl':
      return (
        <g>
          {/* Seated hunched forward with elbow braced against inner knee */}
          <rect x="13" y="42" width="16" height="4.5" rx="2.2" fill={machine} opacity="0.55" />
          <circle cx="33" cy="19" r="3.8" fill={ink} />
          <path d="M31 24 L21 38 L37 38 L39 53" stroke={ink} strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Elbow anchored on thigh curling up */}
          <path d="M31 26 L36 39 L45 31" stroke={ink} strokeWidth="2.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x="42" y="27" width="8" height="4.8" rx="2.3" fill={fill} stroke={accent} strokeWidth="1.5" />
        </g>
      );

    case 'biceps_cable_curl':
      return (
        <g>
          {/* Low cable tower on right */}
          <line x1="51" y1="12" x2="51" y2="54" stroke={machine} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="51" y1="49" x2="38" y2="30" stroke={accent} strokeWidth="1.8" strokeDasharray="2.5 2" />
          <circle cx="51" cy="49" r="2.4" fill={accent} />
          <circle cx="22" cy="16" r="4" fill={ink} />
          <path d="M22 21 L22 40 L19 53 M22 40 L26 53" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M24 25 L26 36 L38 30" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="38" cy="30" r="3" fill={fill} stroke={accent} strokeWidth="1.5" />
        </g>
      );

    // ==================== TRICEPS (9) ====================
    case 'triceps_rope_pushdown':
      return (
        <g>
          <line x1="49" y1="10" x2="49" y2="54" stroke={machine} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="49" y1="13" x2="39" y2="34" stroke={accent} strokeWidth="1.8" strokeDasharray="2.5 2" />
          {/* Distinct split V-ROPE ends! */}
          <path d="M39 34 L34 42 M39 34 L44 42" stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="34" cy="42" r="2.3" fill={fill} stroke={accent} strokeWidth="1.3" />
          <circle cx="44" cy="42" r="2.3" fill={fill} stroke={accent} strokeWidth="1.3" />
          <circle cx="22" cy="17" r="4" fill={ink} />
          <path d="M22 22 L22 40 L19 53 M22 40 L26 53" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M24 26 L27 34 L37 39" stroke={ink} strokeWidth="2.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );

    case 'triceps_bar_pushdown':
      return (
        <g>
          {/* Front view showing straight horizontal bar pushed DOWN */}
          <line x1="32" y1="8" x2="32" y2="36" stroke={accent} strokeWidth="1.8" strokeDasharray="2.5 2" />
          <circle cx="32" cy="18" r="4" fill={ink} />
          <path d="M32 23 L32 41 M32 41 L28 53 M32 41 L36 53" stroke={ink} strokeWidth="3.1" strokeLinecap="round" />
          {/* Elbows pinned to ribs pushing straight bar */}
          <path d="M26 26 L23 33 L24 37 M38 26 L41 33 L40 37" stroke={ink} strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <line x1="17" y1="37" x2="47" y2="37" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
          <rect x="21" y="34.5" width="22" height="5" rx="2.5" fill={fill} stroke={accent} strokeWidth="1.4" />
          <path d="M51 34 L51 44 M48.5 41.5 L51 44 L53.5 41.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'triceps_machine_extension':
      return (
        <g>
          {/* Seated Dip / Tricep Machine pushing side handles DOWN */}
          <rect x="10" y="21" width="6" height="27" rx="2" fill={fill} stroke={accent} strokeWidth="1.4" />
          <path d="M20 20 L20 44 L36 44" stroke={machine} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.55" />
          <circle cx="28" cy="18" r="3.9" fill={ink} />
          <path d="M28 23 L28 40 L40 41 L42 53" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Pushing lever straight down */}
          <path d="M29 27 L38 30 L42 40" stroke={ink} strokeWidth="2.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="42" cy="40" r="3.2" fill={fill} stroke={accent} strokeWidth="1.6" />
          <path d="M51 31 L51 43 M48.5 40.5 L51 43 L53.5 40.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'triceps_skullcrusher_ez':
      return (
        <g>
          <rect x="12" y="42" width="40" height="4.5" rx="2.2" fill={machine} opacity="0.5" />
          <line x1="18" y1="46.5" x2="18" y2="54" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="46" y1="46.5" x2="46" y2="54" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="21" cy="36" r="3.8" fill={ink} />
          <path d="M25 39 L40 39 L47 45 L49 53" stroke={ink} strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M29 38 L28 23 L18 24" stroke={ink} strokeWidth="2.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="17" cy="24" r="4.5" fill={fill} stroke={accent} strokeWidth="1.6" />
          <path d="M20 15 Q27 12 33 18" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'triceps_overhead_dumbbell':
      return (
        <g>
          <circle cx="32" cy="23" r="4" fill={ink} />
          <path d="M32 28 L32 42 M32 42 L28 53 M32 42 L36 53" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M28 30 L24 18 L32 12 M36 30 L40 18 L32 12" stroke={ink} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x="27" y="8.5" width="10" height="6" rx="2.8" fill={fill} stroke={accent} strokeWidth="1.6" />
        </g>
      );

    case 'triceps_overhead_cable_rope':
      return (
        <g>
          {/* Facing AWAY from cable tower extending rope forward overhead */}
          <line x1="11" y1="12" x2="11" y2="54" stroke={machine} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="11" y1="36" x2="45" y2="17" stroke={accent} strokeWidth="1.8" strokeDasharray="2.5 2" />
          <circle cx="33" cy="21" r="3.8" fill={ink} />
          {/* Leaned forward stance */}
          <path d="M31 26 L24 39 L19 52 M24 39 L34 52" stroke={ink} strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M31 25 L46 17" stroke={ink} strokeWidth="2.9" strokeLinecap="round" />
          <circle cx="47" cy="16" r="3.2" fill={fill} stroke={accent} strokeWidth="1.5" />
          <path d="M48 11 L54 9" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );

    case 'triceps_close_grip_bench':
      return (
        <g>
          {/* Front/top view highlighting CLOSE narrow hand grip on barbell */}
          <rect x="26" y="34" width="12" height="18" rx="4" fill={machine} opacity="0.4" />
          <circle cx="32" cy="18" r="4" fill={ink} />
          <line x1="9" y1="29" x2="55" y2="29" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          <rect x="10" y="22" width="5" height="14" rx="2" fill={fill} stroke={accent} strokeWidth="1.5" />
          <rect x="49" y="22" width="5" height="14" rx="2" fill={fill} stroke={accent} strokeWidth="1.5" />
          {/* Narrow hands centered close together */}
          <circle cx="28" cy="29" r="3" fill={fill} stroke={accent} strokeWidth="1.6" />
          <circle cx="36" cy="29" r="3" fill={fill} stroke={accent} strokeWidth="1.6" />
          <path d="M22 41 L28 31 M42 41 L36 31" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />
        </g>
      );

    case 'triceps_dips':
      return (
        <g>
          <path d="M16 32 L16 54 M48 32 L48 54 M12 32 L24 32 M40 32 L52 32" stroke={machine} strokeWidth="2.6" strokeLinecap="round" fill="none" />
          {/* Completely VERTICAL upright torso for tricep focus */}
          <circle cx="32" cy="15" r="4" fill={ink} />
          <path d="M32 20 L32 41 L30 52 M32 41 L34 52" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
          {/* Tight elbows behind back */}
          <path d="M32 23 L23 26 L23 32 M32 23 L41 26 L41 32" stroke={ink} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="23" cy="28" r="2.8" fill={fill} stroke={accent} strokeWidth="1.3" />
          <circle cx="41" cy="28" r="2.8" fill={fill} stroke={accent} strokeWidth="1.3" />
        </g>
      );

    case 'triceps_kickback':
      return (
        <g>
          {/* Bent-over tricep kickback extending forearm STRAIGHT BACK */}
          <circle cx="45" cy="21" r="3.9" fill={ink} />
          <path d="M41 24 L25 29 L22 52 M25 29 L31 52" stroke={ink} strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Upper arm parallel + forearm kicked straight back */}
          <path d="M38 26 L30 28 L16 25" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x="10" y="22.5" width="8" height="4.8" rx="2.3" fill={fill} stroke={accent} strokeWidth="1.5" />
          <path d="M18 36 Q13 33 13 28" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    default:
      return null;
  }
}
