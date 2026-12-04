import {art} from '../forest';
// Hand-pixelled miniatures, rendered once on first use at native resolution.
const patterns={
 robot:['...c...','..ccc..','.dyyyd.','.dkkkd.','..ccc..','dccyccd','dcccccd','..d.d..','.dd.dd.'],
 cart:['....cc..','...cc...','.cccccc.','dccycccd','..d..d..'],
 screen:['ddddddddd','dgggggggd','dgkkggggd','ddddddddd','...ddd...','.ccccccc.'],
 bubble:['..ggg..','.gy..g.','g.....g','.g...g.','..ggg..'],
 cat:['..d...d.......','..dd.dd.......','..dkdkd.....d.','..dcccddddd.dd','...dddcccdd.d.','...dcccccdddd.','...dd...dd....','...d.....d....'],
 dog:['.dd...........','ddcdd......d..','.dckcddd..dd..','..ddccccddd...','...dcccccdd...','...dd..ddd....','..dd....dd....'],
 shade:['...d.d....','..ddddd...','.ddddddd..','ddkddkddd.','.dddddddd.','..dd...dd.'],
 eyes:['dggd..dggd','.dd....dd.'],shadow:['......ddd....','..dddddddddd.','dddddddddd...'],
 leaf:['.....cc','...cggc','..cggc.','.cggc..','..cd...','.d.....'],
 fruit:['..dg.','.dcc.','drrrc','drrrd','.ddd.'], spark:['..g..','.gcg.','gcycg','.gcg.','..g..'],
 flower:['.r.r.','rryrr','.rrr.','..g.g','.ggg.','..g..'],grass:['...g..g','g..gg.g','.ggg.gg','..gggg.'],
 glint:['...cc...','.ccyycc.','...cc...'],print:['.d.d.','d...d','..dd.','.dddd'],
 parcel:['.ddddd.','dccyccd','dyycyyd','dccyccd','.ddddd.'],button:['.ccc.','cdcdc','.ccc.'],
 paper:['..ccccc','.cyyyyc','cydddyc','cyyyyyc','cccccc.'],
 bell:['..d..','.cyc.','.cyc.','ccycc','..d..'],broom:['.....d','....d.','...d..','..cc..','.cccc.','cccycc']
};
const palette={d:'#554050',k:'#302c39',c:'#c29676',g:'#97a780',y:'#f9e3a2',r:'#bf7784'};
const cache=new Map<string,HTMLCanvasElement>();
export function vignetteSprite(kind:string,frame:number){
 const atlas={bird:'critter1',wing:'critter0',hare:'critter2',guest:'walkdown'};
 if(atlas[kind])return art[atlas[kind]+frame%3];
 let img=cache.get(kind);if(img)return img;
 const rows=patterns[kind];if(!rows)return;
 img=document.createElement('canvas');img.width=Math.max(...rows.map(r=>r.length));img.height=rows.length;
 const c=img.getContext('2d')!;
 rows.forEach((r,y)=>[...r].forEach((k,x)=>{if(k!=='.'){c.fillStyle=kind==='shade'?(k==='k'?'#5f5960':'#302a37'):palette[k];c.fillRect(x,y,1,1)}}));
 cache.set(kind,img);return img;
}
