/** Coordinates in logical canvas pixels, after applying the camera offset. */
export type SpeechPoint={x:number,y:number};
export type SpeechCorner='top-left'|'top-right'|'bottom-left'|'bottom-right';
const corners:SpeechCorner[]=['top-left','top-right','bottom-left','bottom-right'];
export function placeEdySpeech(x:number,y:number,w:number,h:number,W:number,H:number,player?:SpeechPoint,previous?:SpeechCorner){
 const positions=corners.map(corner=>{
  const left=corner.endsWith('left')?8:W-w-8;
  const top=corner.startsWith('top')?52:H-h-12;
  // Include space around each sprite so the text moves before touching it.
  const covers=(px:number,py:number)=>left<px+32&&left+w>px-32&&top<py+15&&top+h>py-50;
  return {corner,x:left,y:top,w,h,blocked:covers(x,y)||!!player&&covers(player.x,player.y)};
 });
 return positions.find(p=>p.corner===previous&&!p.blocked)??positions.find(p=>!p.blocked)??positions[0];
}
