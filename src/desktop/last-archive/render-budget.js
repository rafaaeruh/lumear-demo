/* Render policy uses wall time between presentations. Simulation never reads the tier. */
window.ArchiveBudget = class ArchiveBudget {
  static modes=['Baixo','Médio','Alto'];
  constructor(){this.samples=new Float64Array(180);this.reset()}
  reset(){this.index=0;this.count=0;this.last=0;this.deadline=0;this.level=1;this.clock=0;this.frames=0;this.quick=true;this.good=0;this.bad=0;this.cpu=0}
  mode(){return ArchiveBudget.modes[Math.floor(this.level/2)]}
  sample(now,automatic,cap,manual){
    const interval=this.last?now-this.last:0;this.last=now;
    if(interval<=0)return;
    this.samples[this.index++%this.samples.length]=interval;this.count=Math.min(this.count+1,this.samples.length);
    this.clock+=interval;this.frames++;
    if(this.clock<(this.quick?2400:4000))return;
    const ms=this.clock/this.frames, target=cap===30||this.mode()==='Baixo'?1000/30:1000/60;
    if(this.quick&&automatic){this.level=ms<19?2:ms>40?0:1}
    else{
      this.bad=ms>target*1.20?this.bad+1:0;
      this.good=ms<target*1.10&&this.cpu<target*.55?this.good+1:0;
      const base=automatic?0:2*ArchiveBudget.modes.indexOf(manual),max=automatic?5:base+1;
      if(this.bad>=2){this.level=Math.max(base,this.level-1);this.bad=this.good=0}
      if(this.good>=5){this.level=Math.min(max,this.level+1);this.bad=this.good=0}
    }
    this.quick=false;this.frames=this.clock=0;
  }
  ready(now,cap){if(!cap)return true;const step=1000/cap;if(now+.6<this.deadline)return false;this.deadline=this.deadline&&now-this.deadline<step?this.deadline+step:now+step;return true}
  stats(){if(!this.count)return null;const values=Array.from(this.samples.subarray(0,this.count)).sort((a,b)=>a-b);return {current:1000/this.samples[(this.index-1)%this.samples.length],average:1000*this.count/values.reduce((a,b)=>a+b,0),p95:values[Math.ceil(this.count*.95)-1]}}
};
