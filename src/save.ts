import {FIRST_STONE} from './edy/first-stone';
import {newEdy} from './edy/story';
import {remainingFragments} from './edy/fragments';
import {byId} from "./interiors/rooms";
import { maps } from "./world";
export const fresh = () => ({
  edy:newEdy(),
  version: 1,
  forestSeed: 0,
  id: "village",
  x: 838,
  y: 1290,
  seen: {},
  announcedMissions: [] as string[],
  missionBookIntroduced: false,
  done: false,
});
export function read(key, fallback) {
  try {
    return (
      JSON.parse(localStorage.getItem("lumear." + key) || "null") ?? fallback
    );
  } catch {
    return fallback;
  }
}
export function write(key, value) {
  try {
    localStorage.setItem("lumear." + key, JSON.stringify(value));
  } catch {}
}
export function saved() {
  let s = read("journey", null);
  if (!(s?.version === 1 &&
    (Object.hasOwn(maps,s.id)||Object.hasOwn(byId,s.id)) &&
    typeof s.seen === "object" &&
    s.seen &&
    typeof s.done === "boolean"))return null;
  const previous=s.edy,defaults=newEdy();
  const stones=previous?.stones?.includes(FIRST_STONE)?[FIRST_STONE]:[];
  const viewed=previous?.viewed?.includes(FIRST_STONE)?[FIRST_STONE]:[];
  const life={...defaults.life,memoryState:viewed.length?'seen':'unseen',...previous?.life,firstStone:stones[0]??''};
  if(life.memoryState==='playing'&&previous?.life?.memoryVersion!==2){
    const oldPages=[0,3,3,4,5,5,6,6,8,9,10,11,11,11,11,11,11,12,12,12,12,12,12,12,13,14];
    life.memoryPage=oldPages[life.memoryPage]??0;
  }
  life.memoryVersion=2;
  if(stones.length&&!Array.isArray(previous?.life?.fragmentsReserved)){
    life.fragmentsReserved=remainingFragments(life.fragmentsHeard);
  }
  return {...s,announcedMissions:Array.isArray(s.announcedMissions)?s.announcedMissions:[],edy:{...defaults,...previous,version:3,stones,viewed,life}};
}
export const objective = (s) =>
  s.done
    ? "Visite a estrela no Bosque das Pequenas Conquistas."
    : s.seen.Nilo
      ? "Encontre Lia na estação da Ponte dos Fundamentos."
      : s.seen.Lum
        ? "Encontre Nilo, no caminho ao norte."
        : "Converse com Lum, junto à lanterna.";
