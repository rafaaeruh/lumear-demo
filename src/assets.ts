import {costume} from "./visit";
export function artUrl(name: string): string {
  const portrait=/^portrait-(.+)([0-3])$/.exec(name);
  if(portrait && costume(portrait[1]))name="portrait-"+portrait[1]+"-v"+costume(portrait[1])+"-"+portrait[2];
  const embedded = (window as Window & { lumearArt?: Record<string, string> })
    .lumearArt;
  return embedded?.[name] ?? "./art/" + name + (name==="edy-memory"?".webp":".png");
}
