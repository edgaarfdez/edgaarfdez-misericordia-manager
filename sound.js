let ctx,
  master,
  tracks = [],
  timer,
  i = 0;
export let volumes = [0.21, 0.34, 0.22];
function note(hz, t, d, v, k, pan = 0) {
  if (!ctx) return;
  let o = ctx.createOscillator(),
    g = ctx.createGain(),
    p = ctx.createStereoPanner();
  p.pan.value = pan;
  o.frequency.value = hz;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.025);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(p).connect(tracks[k]);
  o.start(t);
  o.stop(t + d + 0.02);
}
export function adjust(j, v) {
  volumes[j] = v;
  if (ctx) tracks[j].gain.value = v;
}
export function ring() {
  if (!ctx) return;
  for (let j = 0; j < 2; j++)
    [1, 2.01, 2.68, 4.15].forEach((f, i) =>
      note(
        f * (j ? 392 : 293.66),
        ctx.currentTime + j * 0.69,
        4.5 - i * 0.76,
        0.37 / (1 + i),
        1,
        j ? 0.4 : -0.4,
      ),
    );
}
export function audio() {
  if (!window.AudioContext) return;
  if (!ctx) {
    ctx = new AudioContext();
    tracks = volumes.map((v) => {
      let g = ctx.createGain();
      g.gain.value = v;
      g.connect(ctx.destination);
      return g;
    });
    const song = [
      146.83, 220, 293.66, 349.23, 329.63, 220, 196, 261.63, 174.61, 220,
      293.66, 392, 349.23, 293.66, 220, 164.81,
    ];
    timer = setInterval(() => {
      if (document.hidden) return;
      let t = ctx.currentTime;
      note(song[i], t, 3, 0.18, 0);
      if (i % 4 === 0) note(song[i] / 2, t, 5, 0.22, 0);
      i = (i + 1) % song.length;
      if (i % 5 === 1)
        for (let j = 0; j < 3; j++)
          note(1950 + j * 300, t + j * 0.13, 0.2, 0.04, 1, Math.sin(i));
    }, 970);
  }
  ctx.resume();
  note(620, ctx.currentTime, 0.13, 0.14, 2);
}

let avisoVial=0
export function sirena35(autos,cam){
 if(!ctx||ctx.state!=='running'||ctx.currentTime<avisoVial||document.hidden)return
 for(const a of autos){
  if(!a.urgente||a.v<.1)continue
  const d=Math.hypot(a.p.x-cam.x,a.p.z-cam.z)
  if(d>56)continue
  const v=.12*(1-d/56),pan=Math.max(-1,Math.min(1,(a.p.x-cam.x)/25))
  note(660,ctx.currentTime,.36,v,2,pan)
  note(880,ctx.currentTime+.35,.36,v,2,pan)
  avisoVial=ctx.currentTime+.77;break
 }
}
