const $=id=>document.getElementById(id), $$=select=>[...document.querySelectorAll(select)];
const icons={
frame:'<rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="m3 16 5-5 4 4 3-3 6 6"/><circle cx="16.5" cy="8.8" r="1.2"/>',
picture:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m3 17 6-6 4 4 3-3 5 6"/>',
compare:'<path d="M12 2v20m-3-17H4q-2 0-2 2v10q0 2 2 2h5m6-14h5q2 0 2 2v10q0 2-2 2h-5"/>',
tiles:'<rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="14" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/>',
keyboard:'<rect x="1.5" y="5" width="21" height="14" rx="2.5"/><path d="M5.3 9h.1m3.2 0h.1m3.2 0h.1m3.2 0h.1m3.2 0h.1M5.3 12.2h.1m3.2 0h.1m3.2 0h.1m3.2 0h.1m3.2 0h.1M8 15.4h8"/>',
moon:'<path d="M20.8 14a9 9 0 0 1-10.9-11A9.2 9.2 0 1 0 20.8 14Z"/>',
light:'<circle cx="12" cy="12" r="4.5"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4"/>',
auto:'<rect x="2" y="3.5" width="20" height="14" rx="2"/><path d="M12 18v3m-4 0h8"/>',
import:'<path d="M12 3v12m-4.5-4.5L12 15l4.5-4.5M3.5 14v4.5q0 2 2 2h13q2 0 2-2V14"/>',
export:'<path d="M12 15V3m-4.5 4.5L12 3l4.5 4.5M3.5 14v4.5q0 2 2 2h13q2 0 2-2V14"/>',
expand:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
shrink:'<path d="M9 4v5H4m11-5v5h5M4 15h5v5m6 0v-5h5"/>',
split:'<path d="m7 8-4 4 4 4m10-8 4 4-4 4M3 12h18"/>',
minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14m-7-7v14"/>',
left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',
down:'<path d="m6 9 6 6 6-6"/>',x:'<path d="m5 5 14 14M19 5 5 19"/>',
swap:'<path d="M3 8h17l-4-4m5 12H4l4 4"/>',
dropper:'<path d="m14 6 3-3a2.8 2.8 0 0 1 4 4l-3 3m-6-6 8 8m-7-5L4 16l-1 5 5-1 9-9"/>',
grid:'<rect x="2.7" y="3" width="18.6" height="18" rx="2"/><path d="M9 3v18m6-18v18M3 9h18M3 15h18"/>',
pencil:'<path d="m14.5 5.5 2.8-2.8a1.7 1.7 0 0 1 2.4 0l1.6 1.6a1.7 1.7 0 0 1 0 2.4L7.7 20.3l-5 1 1-5 10.8-10.8Zm0 0 4 4"/>',
flag:'<path d="M5 21V4c5-4 10 4 15 0v10c-5 4-10-4-15 0"/>',
copy:'<rect x="8" y="8" width="12.5" height="13" rx="2"/><path d="M15 5V4q0-1.5-2-1.5H5q-2 0-2 2V13q0 2 2 2h.5"/>',
star:'<path d="m12 2.2 3.05 6.3 6.95 1-5 4.87 1.19 6.93-6.19-3.26-6.19 3.26L7 14.37 2 9.5l6.95-1L12 2.2Z"/>',
sort:'<path d="M8 5h13m-10 6h10m-7 6h7M5 4v16l-3-3m3 3 3-3"/>',
check:'<path d="m4 12 5 5L20 6"/>',
folder:'<path d="M2 6q0-2 2-2h6l2 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2Z"/>'
};
const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
for(const el of $$('[data-ico]'))el.insertAdjacentHTML('afterbegin',icon(el.dataset.ico));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pad=n=>String(n).padStart(2,'0');
function press(id,on){$(id).setAttribute('aria-pressed',on)}
function click(id,fn){$(id).onclick=fn}
function show(id,on){$(id).hidden=!on}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function hex(rgb){return '#'+[...rgb].slice(0,3).map(x=>Math.round(x).toString(16).padStart(2,'0')).join('').toUpperCase()}
