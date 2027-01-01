// 여러 파일이 같이 쓰는 도구
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
export {T};
export const $=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=c=>new T.Color(c);
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const hsh=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
export const noi=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=ss(0,1,x-i),v=ss(0,1,y-j);return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)};
export const phone=Math.min(innerWidth,innerHeight)<600;
export const tex=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t};
export const std=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.75,...o});
export const M4=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),box=new T.BoxGeometry(1,1,1);
