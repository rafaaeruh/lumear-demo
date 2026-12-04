import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve, relative, dirname } from "node:path";
const root = resolve("dist");
const local = (url) => {
  const file = resolve(root, url.replace(/^\//, ""));
  if (relative(root, file).startsWith("..")) throw new Error("Invalid local path: " + url);
  return file;
};
const data = file => "data:image/png;base64," + readFileSync(file).toString("base64");
const art = Object.fromEntries(readdirSync(local("art"))
  .filter(n => n.endsWith(".png") && n !== "personagens.png")
  .map(n => [n.slice(0, -4), data(local("art/" + n))]));
art['edy-memory']='data:image/webp;base64,'+readFileSync(local('art/edy-memory.webp')).toString('base64');
const escapeScript = s => s.replace(/<\/script/gi, "<\\/script");
let html = readFileSync(local("index.html"), "utf8");
const music = Object.fromEntries(readdirSync(local("audio")).filter(n=>n.endsWith(".mp3")).map(n=>[n.slice(0,-4),"data:audio/mpeg;base64,"+readFileSync(local("audio/"+n)).toString("base64")]));
let scripts = 0;
html = html.replace(/<script\b([^>]*?)\bsrc="((?:\/|\.\/)[^"]+)"([^>]*)><\/script>/g,
  (_, before, url, after) => {
    scripts++;
    const attrs = (before + after).trim();
    const isModule = /\btype="module"/.test(attrs);
    return '<script' + (isModule ? ' type="module"' : '') + '>' + escapeScript(readFileSync(local(url), "utf8")) + '</script>';
  });
if (!scripts) throw new Error("No local scripts found to inline");
html = html.replace(/<script\b/, () => '<script>window.lumearArt=' + escapeScript(JSON.stringify(art)) + ';window.lumearMusic=' + escapeScript(JSON.stringify(music)) + '</script><script');
html = html.replace(/<link\b[^>]*href="((?:\/|\.\/)[^"]+\.css)"[^>]*>/g, (_, url) => {
  const file = local(url);
  const css = readFileSync(file, "utf8").replace(/(?:\.\.\/|\/)title\.png/g, () => data(local("title.png")));
  return '<style>' + css + '</style>';
});
if (/<script\b[^>]*src="(?:\/|\.\/)/.test(html) || /<link\b[^>]*href="(?:\/|\.\/)/.test(html)) throw new Error("Standalone still references external local assets");
writeFileSync(local("index.html"), html);
writeFileSync(local("Jogar.html"), html);
writeFileSync(resolve("Jogar.html"), html);
console.log("Standalone generated:", Buffer.byteLength(html), "bytes");
