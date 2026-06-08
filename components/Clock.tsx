import React, { useState, useEffect } from 'react';

export default function Clock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    // Update immediately on the next whole minute
    const current = new Date();
    const msToNextMinute = (60 - current.getSeconds()) * 1000 - current.getMilliseconds();
    
    // First update at the top of the minute, then every 60 seconds
    let interval: NodeJS.Timeout;
    const timeout = setTimeout(() => {
      setTime(new Date());
      interval = setInterval(() => {
        setTime(new Date());
      }, 60000);
    }, msToNextMinute);

    return () => {
      clearTimeout(timeout);
      if (interval) clearInterval(interval);
    };
  }, []);

  return (
    <span className="font-mono text-xl text-emerald-400 leading-none" suppressHydrationWarning>
      {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
    </span>
  );
}
