import {
  BicepsFlexed,
  Dumbbell,
  Footprints,
  HandFist,
  LibraryBig,
  PersonStanding,
} from "lucide-react-native";
import React from "react";
import Svg, { Circle, Path } from "react-native-svg";

export interface WorkoutDayIconProps {
  /** Workout day id: push, pull, chest, back, arms, shoulders, upper, lower, fullbody, library. */
  id: string;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

/** Bench press: lifter on a bench pressing a plated barbell. */
const PushIcon = ({ size, color }: { size: number; color: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M2.5 7.5h15" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    <Path d="M4.5 5.2v4.6M15.5 5.2v4.6" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
    <Path d="M9.6 14.2V7.5" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
    <Circle cx="6.4" cy="14" r="1.6" stroke={color} strokeWidth="1.6" />
    <Path
      d="M8.2 14.4h7.3l2.4 2.6v3"
      stroke={color}
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M4.5 17h11.5M6.5 17v3M14 17v3"
      stroke={color}
      strokeWidth="1.6"
      strokeLinecap="round"
      opacity={0.6}
    />
  </Svg>
);

/** Pull-up: athlete hanging from a bar, elbows bent. */
const PullIcon = ({ size, color }: { size: number; color: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M3 3.5h18M5 2v3M19 2v3" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
    <Path
      d="M8 3.8 6.6 7.6 9.4 10.6M16 3.8l1.4 3.8-2.8 3"
      stroke={color}
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Circle cx="12" cy="7.6" r="1.8" stroke={color} strokeWidth="1.7" />
    <Path
      d="M9.4 10.6h5.2M12 10.6v5.4M12 16l-2 5M12 16l2 5"
      stroke={color}
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

/** Deadlift: athlete standing tall with a plated barbell at the hips. */
const BackIcon = ({ size, color }: { size: number; color: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="4" r="1.8" stroke={color} strokeWidth="1.7" />
    <Path
      d="M12 6.2v7M12 13.2l-2.4 7.3M12 13.2l2.4 7.3M12 7.8 9 12.4M12 7.8l3 4.6"
      stroke={color}
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path d="M3 12.6h18" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    <Path d="M4.6 10.4v4.4M19.4 10.4v4.4" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
  </Svg>
);

/** Overhead press: athlete pressing a barbell above the head. */
const ShoulderIcon = ({ size, color }: { size: number; color: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M3 4h18" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
    <Path d="M5 2.5v3M19 2.5v3" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
    <Circle cx="12" cy="10" r="2" stroke={color} strokeWidth="1.7" />
    <Path
      d="M12 12.5v7M9 21l3-1.5 3 1.5M9.8 13.5 7 9V5.5M14.2 13.5 17 9V5.5"
      stroke={color}
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

/** One icon per workout day, shared by the Gym page cards and the workout tabs. */
export function WorkoutDayIcon({ id, size = 22, color = "#38BDF8", strokeWidth = 1.9 }: WorkoutDayIconProps) {
  switch (id) {
    case "push":
      return <PushIcon size={size} color={color} />;
    case "pull":
      return <PullIcon size={size} color={color} />;
    case "back":
      return <BackIcon size={size} color={color} />;
    case "shoulders":
      return <ShoulderIcon size={size} color={color} />;
    case "chest":
      return <Dumbbell size={size * 0.9} color={color} strokeWidth={strokeWidth} />;
    case "arms":
      return <HandFist size={size * 0.9} color={color} strokeWidth={strokeWidth} />;
    case "upper":
      return <BicepsFlexed size={size * 0.9} color={color} strokeWidth={strokeWidth} />;
    case "lower":
      return <Footprints size={size * 0.9} color={color} strokeWidth={strokeWidth} />;
    case "fullbody":
      return <PersonStanding size={size * 0.9} color={color} strokeWidth={strokeWidth} />;
    case "library":
      return <LibraryBig size={size * 0.9} color={color} strokeWidth={strokeWidth} />;
    default:
      return <Dumbbell size={size * 0.9} color={color} strokeWidth={strokeWidth} />;
  }
}
