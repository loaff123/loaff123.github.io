// Project a stack of circular sections perpendicular to a closed space curve.
(() => {
  const canvas = document.querySelector('#knot');
  const ctx = canvas.getContext('2d');
  const {sin, cos, PI, hypot} = Math;
  const tau = PI * 2;
  const models = [
    {
      title: ['Trefoil knot', '三叶结'], radius: .73, count: 304, pose: [.14, .08, 1.38],
      point: t => [sin(t) + 2*sin(2*t), cos(t) - 2*cos(2*t), -sin(3*t)]
    },
    {
      title: ['Wavy ring', '波形环'], radius: .6, count: 155, pose: [.8, -.24, -.27],
      point: t => [2.4*cos(t), 2.4*sin(t), .85*sin(4*t)]
    },
    {
      title: ['Cinquefoil knot', '五叶结'], radius: .49, count: 305, pose: [.42, .1, -.2],
      point: t => [(2.28 + cos(5*t))*cos(2*t), (2.28 + cos(5*t))*sin(2*t), sin(5*t)]
    }
  ];
  let index = 0, pitch, yaw, roll, rings, drag, frame;
  function project([x,y,z]) {
    const a = y*cos(pitch)-z*sin(pitch);
    const b = y*sin(pitch)+z*cos(pitch);
    const c = x*cos(yaw)+b*sin(yaw);
    return [c*cos(roll)-a*sin(roll), a*cos(roll)+c*sin(roll), b*cos(yaw)-x*sin(yaw)];
  }
  function select(next) {
    index = (next + models.length) % models.length;
    const {pose, point, count} = models[index];
    [pitch, yaw, roll] = pose;
    rings = Array.from({length: count}, (_, i) => {
      const t = tau*i/count;
      const a = point(t-.0001), b = point(t+.0001);
      const v = b.map((x,j) => x-a[j]);
      const axis = v.map(x => x / hypot(...v));
      return [point(t), axis];
    });
    label();
    draw();
  }
  function label() {
    const zh = document.documentElement.lang.startsWith('zh');
    const name = models[index].title[Number(zh)];
    document.querySelector('#figure-name').textContent = (zh ? '图 ' : 'Fig. ') + '0' + (index+1) + '  /  ' + name;
    canvas.ariaLabel = name + (zh ? '。拖动或按方向键旋转。' : '. Drag or use the arrow keys to rotate.');
    document.querySelectorAll('.pager button').forEach((b,i) => {
      b.ariaLabel = (zh ? ['上一个图形','下一个图形'] : ['Previous shape','Next shape'])[i];
    });
  }
  function draw() {
    frame = 0;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w*dpr) || canvas.height !== Math.round(h*dpr)) {
      canvas.width = Math.round(w*dpr);
      canvas.height = Math.round(h*dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const r = models[index].radius;
    const sections = rings.map(([p, n]) => [project(p), project(n)]).sort((a,b) => a[0][2]-b[0][2]);
    const bounds = [0,1].map(i => {
      const values = sections.map(s => s[0][i]);
      return [Math.min(...values)-r, Math.max(...values)+r];
    });
    const [[l,rt],[top,btm]] = bounds;
    const s = Math.min(w*.965/(rt-l), h*.986/(btm-top));
    ctx.translate(w/2-(l+rt)*s/2, h/2-(top+btm)*s/2);
    ctx.lineWidth = Math.max(.92, Math.min(1.8, s*.031));
    for (const [[x,y,z],[nx,ny,nz]] of sections) {
      // Each projected circle has minor radius r * |normal.z|.
      const shade = Math.round(18*z);
      ctx.beginPath();
      ctx.ellipse(x*s,y*s,r*s, r*s*Math.abs(nz),Math.atan2(-nx,ny),0,tau);
      ctx.fillStyle = 'rgb(255,' + Math.min(248,235+shade/2) + ',' + Math.min(243,214+shade) + ')';
      ctx.fill();
      ctx.strokeStyle = 'rgb(' + Math.min(255,239+shade) + ',' + (70+shade/2) + ',17)';
      ctx.stroke();
    }
  }
  function rotate(x,y) {
    yaw += x;
    pitch -= y;
    if (!frame) frame = requestAnimationFrame(draw);
  }
  canvas.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    drag = [e.clientX, e.clientY];
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag || !canvas.hasPointerCapture(e.pointerId)) return;
    rotate((e.clientX-drag[0])*.012, (e.clientY-drag[1])*.012);
    drag = [e.clientX,e.clientY];
  });
  canvas.addEventListener('lostpointercapture', () => { drag = null; });
  canvas.addEventListener('keydown', e => {
    const move = {ArrowUp:[0,-1], ArrowDown:[0,1], ArrowLeft:[-1,0], ArrowRight:[1,0]}[e.key];
    if (move) { e.preventDefault(); rotate(move[0]*.14, move[1]*.14); }
    if (e.key === 'Home') { e.preventDefault(); select(index); }
  });
  document.querySelectorAll('.pager button').forEach((b,i) => b.addEventListener('click', () => select(index + (i ? 1 : -1))));
  new MutationObserver(label).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  new ResizeObserver(draw).observe(canvas);
  select(0);
})();
