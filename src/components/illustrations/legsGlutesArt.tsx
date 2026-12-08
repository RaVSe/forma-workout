import React from 'react';
import type { ArtPalette } from './chestBackArt';

export function renderLegsGlutesArt(key: string, p: ArtPalette): React.ReactNode | null {
  const { ink, machine, accent, fill } = p;

  switch (key) {
    // ==================== LEGS (16) ====================
    case 'legs_leg_press_low':
      return (
        <g>
          {/* 45 deg sled platform */}
          <path d="M13 35 L21 48 L33 48" stroke={machine} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.55" />
          <line x1="39" y1="12" x2="54" y2="30" stroke={machine} strokeWidth="4.2" strokeLinecap="round" />
          {/* Highlighted LOWER foot zone on sled! */}
          <line x1="46.5" y1="21" x2="54" y2="30" stroke={accent} strokeWidth="4.8" strokeLinecap="round" />
          {/* Lifter pushing LOW part of sled -> quad accent */}
          <circle cx="17" cy="31" r="3.7" fill={ink} />
          <path d="M20 35 L28 44 L36 36 L49 27" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="49" cy="27" r="3.4" fill={fill} stroke={accent} strokeWidth="1.6" />
          {/* Downward/low badge dot */}
          <path d="M53 38 L53 45 M50.5 42.5 L53 45 L55.5 42.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );

    case 'legs_leg_press_high':
      return (
        <g>
          {/* 45 deg sled platform */}
          <path d="M13 35 L21 48 L33 48" stroke={machine} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.55" />
          <line x1="39" y1="12" x2="54" y2="30" stroke={machine} strokeWidth="4.2" strokeLinecap="round" />
          {/* Highlighted UPPER foot zone on sled! */}
          <line x1="39" y1="12" x2="46.5" y2="21" stroke={accent} strokeWidth="4.8" strokeLinecap="round" />
          {/* Lifter pushing HIGH part of sled -> glute/hamstring accent */}
          <circle cx="17" cy="31" r="3.7" fill={ink} />
          <path d="M20 35 L28 44 L34 29 L43 17" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="43" cy="17" r="3.4" fill={fill} stroke={accent} strokeWidth="1.6" />
          {/* Upward/high indicator arrow */}
          <path d="M53 20 L53 12 M50.5 14.5 L53 12 L55.5 14.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );

    case 'legs_horizontal_leg_press':
      return (
        <g>
          {/* Upright seated horizontal leg press */}
          <path d="M15 20 L15 44 L31 44" stroke={machine} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.55" />
          <line x1="50" y1="22" x2="50" y2="48" stroke={accent} strokeWidth="4.2" strokeLinecap="round" />
          <line x1="15" y1="50" x2="52" y2="50" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          {/* Seated person pushing horizontally */}
          <circle cx="22" cy="19" r="3.8" fill={ink} />
          <path d="M22 24 L22 40 L35 37 L48 37" stroke={ink} strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="48" cy="37" r="3" fill={fill} stroke={accent} strokeWidth="1.5" />
        </g>
      );

    case 'legs_lying_leg_curl':
      return (
        <g>
          {/* Photo 3: Angled/peaked Prone Leg Curl machine bench with front handles */}
          <path d="M12 45 L30 35 L49 44" stroke={machine} strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.58" />
          <line x1="17" y1="43" x2="17" y2="54" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="44" y1="42" x2="44" y2="54" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          {/* Front grip handle */}
          <path d="M49 44 L51 50" stroke={machine} strokeWidth="2.2" strokeLinecap="round" />
          {/* Prone person lying forward-down, gripping front handle, curling legs up 90 deg */}
          <circle cx="48" cy="34" r="3.8" fill={ink} />
          <path d="M44 36 L30 31 L18 37 L18 20" stroke={ink} strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M44 37 L50 48" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          {/* Highlighted hamstring muscle */}
          <ellipse cx="24" cy="32" rx="5.2" ry="2.5" transform="rotate(-24 24 32)" fill={fill} opacity="0.95" />
          {/* Thick foam ankle roller pad */}
          <circle cx="15" cy="22" r="4.2" fill={fill} stroke={accent} strokeWidth="1.8" />
          {/* Curved curl-up motion arrow */}
          <path d="M10 34 Q8 25 14 16" stroke={accent} strokeWidth="1.9" strokeLinecap="round" fill="none" />
          <path d="M11 17.5 L14.5 15.5 L15.5 19" stroke={accent} strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'legs_seated_leg_curl':
      return (
        <g>
          {/* Upright seated leg curl machine with distinct top thigh lap pad */}
          <path d="M17 20 L17 40 L34 40" stroke={machine} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.55" />
          <line x1="24" y1="40" x2="24" y2="54" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          {/* Lap restraint pad on top of thigh */}
          <rect x="27" y="30" width="11" height="4.5" rx="2.2" fill={fill} stroke={accent} strokeWidth="1.5" />
          <circle cx="23" cy="16" r="3.9" fill={ink} />
          {/* Curling lower leg BACK underneath seat */}
          <path d="M23 21 L23 36 L38 37 L34 50" stroke={ink} strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="36" cy="49" r="3.6" fill={fill} stroke={accent} strokeWidth="1.7" />
          {/* Backward curl arc */}
          <path d="M48 41 Q46 49 40 51" stroke={accent} strokeWidth="1.9" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'legs_barbell_squat':
      return (
        <g>
          <line x1="9" y1="22" x2="55" y2="22" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
          <rect x="10" y="15" width="5" height="14" rx="2.2" fill={fill} stroke={accent} strokeWidth="1.5" />
          <rect x="49" y="15" width="5" height="14" rx="2.2" fill={fill} stroke={accent} strokeWidth="1.5" />
          <circle cx="32" cy="14" r="4" fill={ink} />
          <path d="M32 21 L32 36 M32 36 L20 41 L23 53 M32 36 L44 41 L41 53" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M21 22 L25 27 M43 22 L39 27" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );

    case 'legs_front_squat':
      return (
        <g>
          {/* Side-profile upright front squat with bar on front delts */}
          <circle cx="34" cy="16" r="4" fill={ink} />
          <path d="M33 21 L29 37 L42 42 L39 53" stroke={ink} strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M32 24 L43 25" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="42" cy="23" r="5" fill={fill} stroke={accent} strokeWidth="1.8" />
          <circle cx="42" cy="23" r="1.7" fill={ink} />
          <path d="M17 31 L17 42 M14.5 39.5 L17 42 L19.5 39.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'legs_smith_squat':
      return (
        <g>
          {/* Guided Smith Machine rails */}
          <line x1="15" y1="9" x2="15" y2="54" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="49" y1="9" x2="49" y2="54" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="13" y1="10" x2="51" y2="10" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          {/* Guided bar */}
          <line x1="15" y1="24" x2="49" y2="24" stroke={ink} strokeWidth="2.4" />
          <rect x="12" y="19" width="6" height="10" rx="2" fill={fill} stroke={accent} strokeWidth="1.5" />
          <rect x="46" y="19" width="6" height="10" rx="2" fill={fill} stroke={accent} strokeWidth="1.5" />
          {/* Lifter squatting inside frame */}
          <circle cx="32" cy="18" r="3.6" fill={ink} />
          <path d="M32 24 L32 37 M32 37 L24 43 L26 53 M32 37 L40 43 L38 53" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );

    case 'legs_hack_squat':
      return (
        <g>
          {/* Angled Hack Squat back-sled track */}
          <line x1="20" y1="12" x2="36" y2="53" stroke={machine} strokeWidth="4.5" strokeLinecap="round" opacity="0.55" />
          <line x1="34" y1="53" x2="54" y2="53" stroke={machine} strokeWidth="3" strokeLinecap="round" />
          {/* Shoulder pad carriage */}
          <rect x="20" y="18" width="9" height="6" rx="2.5" transform="rotate(-22 24 21)" fill={fill} stroke={accent} strokeWidth="1.6" />
          {/* Person leaning back on angled sled */}
          <circle cx="29" cy="17" r="3.8" fill={ink} />
          <path d="M29 22 L34 36 L46 41 L44 52" stroke={ink} strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M13 24 L17 34" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );

    case 'legs_goblet_squat':
      return (
        <g>
          {/* Front view deep goblet squat holding vertical dumbbell at chest */}
          <circle cx="32" cy="15" r="4" fill={ink} />
          <path d="M32 20 L32 35 M32 35 L20 40 L22 52 M32 35 L44 40 L42 52" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Vertical dumbbell cupped at chest */}
          <rect x="28.5" y="22" width="7" height="12" rx="3" fill={fill} stroke={accent} strokeWidth="1.6" />
          <path d="M24 26 L28.5 29 M40 26 L35.5 29" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );

    case 'legs_rdl_barbell':
      return (
        <g>
          {/* Side profile straight-leg barbell RDL hinge */}
          <circle cx="47" cy="22" r="3.9" fill={ink} />
          {/* Nearly straight legs + horizontal flat back hinge */}
          <path d="M43 24 L25 29 L23 53 M25 29 L28 53" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Arms straight down holding barbell close to shins */}
          <path d="M38 26 L36 44" stroke={ink} strokeWidth="2.9" strokeLinecap="round" />
          <circle cx="36" cy="45" r="6" fill={fill} stroke={accent} strokeWidth="1.9" />
          <circle cx="36" cy="45" r="1.8" fill={ink} />
          {/* Hip-back arrow */}
          <path d="M20 27 L12 27 M14.5 24.5 L12 27 L14.5 29.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'legs_rdl_dumbbell':
      return (
        <g>
          <circle cx="46" cy="22" r="3.9" fill={ink} />
          <path d="M42 24 L25 29 L23 53 M25 29 L29 53" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M38 26 L36 42" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />
          {/* Horizontal dumbbell near shins */}
          <rect x="30" y="41" width="12" height="5.5" rx="2.5" fill={fill} stroke={accent} strokeWidth="1.6" />
          <ellipse cx="23" cy="39" rx="2.6" ry="5.5" fill={fill} opacity="0.85" />
        </g>
      );

    case 'legs_lunges_dumbbell':
      return (
        <g>
          <circle cx="32" cy="14" r="4" fill={ink} />
          <path d="M32 19 L32 34 M32 34 L44 39 L44 52 M32 34 L20 44 L14 51" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M32 22 L27 34 M32 22 L37 34" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          <rect x="23" y="33" width="7" height="4.2" rx="2" fill={fill} stroke={accent} strokeWidth="1.4" />
          <rect x="34" y="33" width="7" height="4.2" rx="2" fill={fill} stroke={accent} strokeWidth="1.4" />
        </g>
      );

    case 'legs_bulgarian_split_squat':
      return (
        <g>
          <rect x="10" y="42" width="14" height="11" rx="2.5" fill={machine} opacity="0.45" />
          <circle cx="39" cy="14" r="4" fill={ink} />
          <path d="M38 19 L35 34 L47 40 L46 53" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M35 34 L25 43 L17 42" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M38 22 L39 34" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          <rect x="35" y="34" width="8.5" height="4.5" rx="2.2" fill={fill} stroke={accent} strokeWidth="1.4" />
        </g>
      );

    case 'legs_hip_adduction':
      return (
        <g>
          {/* Seated adduction: pads INSIDE thighs, arrows squeezing INWARD */}
          <circle cx="32" cy="15" r="4" fill={ink} />
          <path d="M32 20 L32 32 M32 32 L17 41 L19 52 M32 32 L47 41 L45 52" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Inner thigh pads */}
          <rect x="24" y="38" width="4.5" height="9" rx="2.2" fill={fill} stroke={accent} strokeWidth="1.5" />
          <rect x="35.5" y="38" width="4.5" height="9" rx="2.2" fill={fill} stroke={accent} strokeWidth="1.5" />
          {/* Squeeze INWARD arrows */}
          <path d="M12 45 L21 45 M18.5 42.5 L21 45 L18.5 47.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <path d="M52 45 L43 45 M45.5 42.5 L43 45 L45.5 47.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    // ==================== GLUTES (6) ====================
    case 'glutes_barbell_hip_thrust':
      return (
        <g>
          <rect x="9" y="36" width="14" height="16" rx="3" fill={machine} opacity="0.45" />
          <circle cx="19" cy="25" r="3.8" fill={ink} />
          <path d="M22 30 L40 30 L48 41 L48 52" stroke={ink} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="35" cy="28" r="6" fill={fill} stroke={accent} strokeWidth="1.8" />
          <circle cx="35" cy="28" r="1.8" fill={ink} />
          <path d="M35 18 L35 11 M32.5 13.5 L35 11 L37.5 13.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'glutes_machine_hip_thrust':
      return (
        <g>
          {/* Glute Drive belt machine with footrest platform */}
          <rect x="10" y="35" width="13" height="17" rx="3" fill={machine} opacity="0.5" />
          <line x1="10" y1="52" x2="54" y2="52" stroke={machine} strokeWidth="3" strokeLinecap="round" />
          <path d="M48 40 L54 52" stroke={machine} strokeWidth="3.2" strokeLinecap="round" />
          {/* Belt strap over hips */}
          <rect x="31" y="25" width="9" height="11" rx="3" fill={fill} stroke={accent} strokeWidth="1.7" />
          <circle cx="19" cy="24" r="3.8" fill={ink} />
          <path d="M22 29 L41 30 L49 41 L50 50" stroke={ink} strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M35.5 21 L35.5 13 M33 15.5 L35.5 13 L38 15.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'glutes_hip_abduction':
      return (
        <g>
          {/* Seated abduction: pads OUTSIDE thighs, arrows pushing OUTWARD */}
          <circle cx="32" cy="15" r="4" fill={ink} />
          <path d="M32 20 L32 32 M32 32 L21 41 L22 52 M32 32 L43 41 L42 52" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Outer knee pads */}
          <rect x="14" y="37" width="4.5" height="10" rx="2.2" fill={fill} stroke={accent} strokeWidth="1.5" />
          <rect x="45.5" y="37" width="4.5" height="10" rx="2.2" fill={fill} stroke={accent} strokeWidth="1.5" />
          {/* Push OUTWARD arrows */}
          <path d="M12 42 L6 42 M8.5 39.5 L6 42 L8.5 44.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <path d="M52 42 L58 42 M55.5 39.5 L58 42 L55.5 44.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'glutes_cable_kickback':
      return (
        <g>
          <line x1="12" y1="12" x2="12" y2="53" stroke={machine} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="12" y1="47" x2="50" y2="40" stroke={accent} strokeWidth="1.8" strokeDasharray="2.5 2" />
          <circle cx="24" cy="17" r="4" fill={ink} />
          <path d="M25 22 L31 35 L27 52" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M31 35 L50 40" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M26 25 L13 28" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="50" cy="40" r="3.2" fill={fill} stroke={accent} strokeWidth="1.6" />
        </g>
      );

    case 'glutes_machine_kickback':
      return (
        <g>
          {/* Dedicated kickback lever machine with chest pad */}
          <line x1="14" y1="22" x2="14" y2="53" stroke={machine} strokeWidth="3" strokeLinecap="round" />
          <rect x="14" y="25" width="7" height="11" rx="2.5" fill={machine} opacity="0.55" />
          {/* Swinging foot plate */}
          <path d="M34 52 L50 38" stroke={machine} strokeWidth="2.4" strokeLinecap="round" />
          <rect x="46" y="34" width="6" height="11" rx="2.5" transform="rotate(-25 49 39.5)" fill={fill} stroke={accent} strokeWidth="1.6" />
          <circle cx="25" cy="18" r="3.9" fill={ink} />
          <path d="M25 23 L29 36 L26 52 M29 36 L47 40" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );

    case 'glutes_step_ups':
      return (
        <g>
          {/* High plyo box / step */}
          <rect x="34" y="38" width="18" height="15" rx="3" fill={fill} stroke={accent} strokeWidth="1.6" />
          {/* Stepping up figure */}
          <circle cx="29" cy="14" r="4" fill={ink} />
          <path d="M29 19 L29 33 L42 32 L42 38 M29 33 L20 43 L19 52" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M29 22 L24 33 M29 22 L34 33" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M47 28 L47 19 M44.5 21.5 L47 19 L49.5 21.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    default:
      return null;
  }
}
