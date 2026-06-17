/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';

interface AnimatedCounterProps {
  value: number;
  duration?: number; // duration in ms
  suffix?: string;
  prefix?: string;
  className?: string;
  usePersian?: boolean;
}

const farsiDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export const formatPersianNumber = (num: number): string => {
  const formatter = new Intl.NumberFormat('fa-IR', {
    useGrouping: true,
  });
  return formatter.format(num);
};

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  duration = 1200,
  suffix = '',
  prefix = '',
  className = '',
  usePersian = true,
}) => {
  const [count, setCount] = useState<number>(0);

  useEffect(() => {
    let startTime: number | null = null;
    const startValue = 0;
    const endValue = value;

    if (endValue === 0) {
      setCount(0);
      return;
    }

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      const percentage = Math.min(progress / duration, 1);

      // Easing out quadratic
      const easePercentage = percentage * (2 - percentage);
      const currentVal = Math.floor(startValue + (endValue - startValue) * easePercentage);

      setCount(currentVal);

      if (percentage < 1) {
        requestAnimationFrame(animate);
      } else {
        setCount(endValue);
      }
    };

    requestAnimationFrame(animate);
  }, [value, duration]);

  const displayValue = usePersian ? formatPersianNumber(count) : count.toLocaleString();

  return (
    <span className={className} dir="rtl">
      {prefix}
      {displayValue}
      {suffix && <span className="mr-1 text-[11px] font-normal text-luxury-400">{suffix}</span>}
    </span>
  );
};
