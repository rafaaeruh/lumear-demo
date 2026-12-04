/** All branches share each paint pass. The mask records the same outer strokes. */
export function paintTrails(
  c: CanvasRenderingContext2D,
  paths: number[][][],
  widths: number[] = [],
  meadow = false,
  secret = -1,
) {
  const ends = new Set(paths.flatMap((p) => [p[0].join(), p.at(-1)!.join()]));
  const routes = paths.map((points) => {
    const line = new Path2D();
    points.forEach(([x, y], i) => {
      if (i === 0) {
        line.moveTo(x, y);
        return;
      }
      if (i === points.length - 1 || ends.has([x, y].join())) {
        line.lineTo(x, y);
        return;
      }
      const [ax, ay] = points[i - 1],
        [bx, by] = points[i + 1];
      const a = Math.min(0.16, 36 / Math.hypot(ax - x, ay - y)),
        b = Math.min(0.16, 36 / Math.hypot(bx - x, by - y));
      line.lineTo(x + (ax - x) * a, y + (ay - y) * a);
      line.quadraticCurveTo(x, y, x + (bx - x) * b, y + (by - y) * b);
    });
    return line;
  });
  function paint(ctx: CanvasRenderingContext2D, width: number, color: string) {
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    routes.forEach((line, i) => {
      ctx.lineWidth = (width * (widths[i] ?? (i === 0 ? 64 : 50))) / 64;
      if(i!==secret){ctx.stroke(line);return}
      // Brush the old footpath along one smooth centreline. Both the painted
      // earth and the vegetation exclusion mask use these same overlapping dabs.
      const points=paths[i],base=ctx.lineWidth*.5;
      ctx.fillStyle=color;
      for(let j=0;j<points.length;j++){
        const b=points[j],p=points[Math.max(0,j-1)],q=points[Math.min(points.length-1,j+1)];
        const a=j?[(p[0]+b[0])/2,(p[1]+b[1])/2]:b;
        const z=j<points.length-1?[(q[0]+b[0])/2,(q[1]+b[1])/2]:b;
        const steps=Math.ceil((Math.hypot(b[0]-a[0],b[1]-a[1])+Math.hypot(z[0]-b[0],z[1]-b[1]))/2);
        for(let n=0;n<=steps;n++){
          const t=n/steps,u=1-t,x=u*u*a[0]+2*t*u*b[0]+t*t*z[0],y=u*u*a[1]+2*t*u*b[1]+t*t*z[1];
          ctx.beginPath();ctx.arc(x,y,base*(1+.12*Math.sin(y*.081)+.065*Math.sin(x*.43)),0,Math.PI*2);ctx.fill();
        }
      }
    });
  }
  const { width: w, height: h } = c.canvas,
    mask = document.createElement("canvas");
  mask.width = w;
  mask.height = h;
  const mc = mask.getContext("2d")!;
  paint(mc, 64, "white");
  const pixels = mc.getImageData(0, 0, w, h).data;
  // Summed-area table for testing a whole sprite footprint in constant time.
  const stride = w + 1,
    sums = new Uint32Array(stride * (h + 1));
  for (let y = 0; y < h; y++) {
    let row = 0;
    for (let x = 0; x < w; x++) {
      row += pixels[4 * (y * w + x) + 3] > 0 ? 1 : 0;
      sums[(y + 1) * stride + x + 1] = sums[y * stride + x + 1] + row;
    }
  }
  paint(c, 64, meadow?"#a9b48c":"#ad99b6");
  paint(c, 60, meadow?"#d6c49e":"#d4bed0");
  paint(c, 51, meadow?"#e8d1aa":"#e4cfce");
  return (x: number, y: number, halfWidth = 0, height = 0, below = 0) => {
    const a = Math.max(0, Math.min(w, Math.floor(x - halfWidth))),
      b = Math.max(0, Math.min(w, Math.ceil(x + halfWidth + 1)));
    const u = Math.max(0, Math.min(h, Math.floor(y - height))),
      v = Math.max(0, Math.min(h, Math.ceil(y + below + 1)));
    return (
      sums[v * stride + b] -
        sums[u * stride + b] -
        sums[v * stride + a] +
        sums[u * stride + a] >
      0
    );
  };
}
