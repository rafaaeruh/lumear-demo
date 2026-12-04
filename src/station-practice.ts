import {openStation} from './activities/ui';
/** Compatibility adapter for existing world and village workshop interactions. */
export function stationPractice(mode:'basics'|'order'|'repair',after:()=>void){openStation('practice-'+mode,after)}
