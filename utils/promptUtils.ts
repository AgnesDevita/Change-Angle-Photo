export const getYawDescription = (yaw: number): string => {
  const normalizedAngle = Math.round(yaw) % 360;
  const angle = (normalizedAngle < 0) ? normalizedAngle + 360 : normalizedAngle;

  if (angle >= 337.5 || angle < 22.5) return "from the front";
  if (angle >= 22.5 && angle < 67.5) return "from the front-right";
  if (angle >= 67.5 && angle < 112.5) return "from the right side";
  if (angle >= 112.5 && angle < 157.5) return "from the back-right";
  if (angle >= 157.5 && angle < 202.5) return "from the back";
  if (angle >= 202.5 && angle < 247.5) return "from the back-left";
  if (angle >= 247.5 && angle < 292.5) return "from the left side";
  if (angle >= 292.5 && angle < 337.5) return "from the front-left";
  return "from the front";
};

export const getPitchDescription = (pitch: number): string => {
    const angle = Math.round(pitch);
    if (angle > 75) return "from directly above (top-down view)";
    if (angle > 45) return "from a high angle";
    if (angle > 15) return "from slightly above";
    if (angle < -75) return "from directly below (bottom-up view)";
    if (angle < -45) return "from a low angle";
    if (angle < -15) return "from slightly below";
    return "at eye-level";
};
