import { useState } from "react";

export default function CustomSlider() {
  const [value, setValue] = useState(50);

  return (
    <input
      type="range"
      min="0"
      max={100}
      value={value}
      onChange={(e) => setValue(Number(e.target.value))}
      className="w-full h-2 rounded-lg appearance-none "
      style={{
        background: `linear-gradient(to right, #60a5fa 0%, #60a5fa ${value}%, #e5e7eb ${value}%, #e5e7eb 100%)`,
      }}
    />
  );
}
