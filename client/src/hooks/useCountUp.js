import { useState, useEffect } from 'react';

/**
 * Animated number count-up hook
 * Counts from 0 up to target value with configurable duration and decimal precision.
 */
export function useCountUp(targetValue, duration = 1200, decimals = 0) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    let startTime = null;
    let animationFrameId;

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      
      // Smooth easeOutExpo curve
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const val = ease * targetValue;
      
      setCurrent(decimals > 0 ? parseFloat(val.toFixed(decimals)) : Math.round(val));

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step);
      }
    };

    animationFrameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrameId);
  }, [targetValue, duration, decimals]);

  return current;
}
