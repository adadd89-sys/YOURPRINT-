import type { CSSProperties } from "react";

const types = ["tee", "hoodie", "sweatshirt"] as const;
export function GarmentBackground() {
  return <div className="logo-garments" aria-hidden="true">
    {Array.from({length: 30}, (_, i) => {
      const col=i%5, row=Math.floor(i/5);
      const style = {
        "--gx": `${col*24-2+(row%2)*9}%`,
        "--gy": `${row*20-5}%`,
        "--gr": `${[-24,15,-9,24,-15,8][i%6]}deg`,
        "--gs": `${[20,24,21,23,19][(i+row)%5]}%`,
        "--gd": `${-(i%7)*1.1}s`
      } as CSSProperties;
      return <img key={i} src={`/art/${types[(i+row)%3]}.svg`} alt="" draggable={false} style={style}/>;
    })}
  </div>;
}
