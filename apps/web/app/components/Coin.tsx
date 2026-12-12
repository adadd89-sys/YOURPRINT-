const layers = Array.from({ length: 15 }, (_, index) => index - 7);

// A spinning 3D coin: two logo faces with stacked discs between them as the edge.
export function Coin({ size }: { size: number }) {
  return (
    <div className="coin" style={{ width: size, height: size }} role="img" aria-label="YOURPRINT">
      <div className="coin-body">
        {layers.map((depth) => <span key={depth} className="coin-edge" style={{ transform: `translateZ(${depth}px)` }} />)}
        <img className="coin-face" src="/art/coin.jpg" alt="" style={{ transform: "translateZ(8px)" }} />
        <img className="coin-face" src="/art/coin.jpg" alt="" style={{ transform: "rotateY(180deg) translateZ(8px)" }} />
      </div>
    </div>
  );
}
