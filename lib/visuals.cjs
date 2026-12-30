const esc = value => String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));

function terrain() {
  const point = (u, v) => {
    const x = 400 + (u - .5) * (130 + 730 * v);
    const y = 140 + v * 200 - (Math.sin(u * 8.8 + v * 3.2) * 35 + Math.cos(u * 5.2 - v * 2.1) * 22) * Math.sin(Math.PI * (.19 + .64 * v));
    return [x.toFixed(1), y.toFixed(1)];
  };
  const line = points => points.map(([x,y], i) => (i ? "L" : "M") + x + " " + y).join(" ");
  const rows = Array.from({length: 27}, (_, i) => Array.from({length: 81}, (_, j) => point(j / 80, i / 26)));
  const fills = rows.slice(0, -1).map((row, i) => '<path d="' + line([...row, ...rows[i+1].slice().reverse()]) + 'Z" fill="url(#surface)" opacity="' + (.83 + i * .005).toFixed(2) + '"/>').join("");
  const horizontal = rows.map(row => '<path d="' + line(row) + '"/>').join("");
  const vertical = Array.from({length: 37}, (_, i) => '<path d="' + line(Array.from({length: 27}, (_, j) => point(i / 36, j / 26))) + '"/>').join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="sky" x2="1" y2="1"><stop stop-color="#0b1333"/><stop offset=".56" stop-color="#252062"/><stop offset="1" stop-color="#080c22"/></linearGradient>
      <radialGradient id="light"><stop stop-color="#9d56ff" stop-opacity=".55"/><stop offset="1" stop-color="#653cff" stop-opacity="0"/></radialGradient>
      <linearGradient id="surface" x2=".8" y2="1"><stop stop-color="#2c2068"/><stop offset=".45" stop-color="#30237c"/><stop offset="1" stop-color="#111338"/></linearGradient>
      <linearGradient id="wire"><stop stop-color="#5e74ff" stop-opacity=".35"/><stop offset=".48" stop-color="#c28aff"/><stop offset=".8" stop-color="#6bbaff"/><stop offset="1" stop-color="#45e2ff" stop-opacity=".45"/></linearGradient>
      <pattern id="skygrid" width="34" height="34" patternUnits="userSpaceOnUse"><path d="M34 0H0V34" fill="none" stroke="#adacff" stroke-opacity=".1"/></pattern>
    </defs>
    <path fill="url(#sky)" d="M0 0h800v360H0z"/><path fill="url(#skygrid)" d="M0 0h800v360H0z"/>
    <ellipse cx="510" cy="125" rx="260" ry="160" fill="url(#light)"/>
    ${fills}<g fill="none" stroke="url(#wire)" stroke-width="1" stroke-linejoin="round" opacity=".87">${horizontal}${vertical}</g>
  </svg>`;
}

const r = (x,y,w,h,fill,rx=0,stroke="none") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`;
const t = (x,y,content,size=12,fill="#c6c9e2",weight=500) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${weight}">${esc(content)}</text>`;
const c = (x,y,rad,fill,stroke="none") => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}" stroke="${stroke}"/>`;
const line = (x1,y1,x2,y2,stroke="#444467",width=1) => `<path d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="${stroke}" stroke-width="${width}"/>`;
const dots = (x,y) => c(x,y,3,"#976aff")+c(x+11,y,3,"#5e6bba")+c(x+22,y,3,"#54d6e6");
const bar = (x,y,w,color="#39395b") => r(x,y,w,5,color,2.5);
const shell = inner => `<svg class="product-svg" viewBox="0 0 640 410" role="presentation" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" style="font-family:Manrope,Arial,sans-serif">${inner}</svg>`;
const frame = (x,y,w,h,title) => r(x+4,y+9,w,h,"#070812",16)+r(x,y,w,h,"#15172d",16,"#4a456b")+r(x,y,w,34,"#22223d",16)+r(x,y+19,w,15,"#22223d")+dots(x+17,y+17)+t(x+52,y+21,title,10,"#a5a9c7",600)+line(x,y+34,x+w,y+34);

function productVisual(id) {
  if (id === "web") return shell(
    frame(35,51,495,298,"Forma / storefront") +
    r(47,96,470,237,"#171d45",8) +
    `<image href="/assets/terrain.svg" x="235" y="107" width="275" height="220" preserveAspectRatio="xMidYMid slice" opacity=".95"/>` +
    r(57,109,168,207,"#151736",8)+t(69,131,"FORMA",13,"#f4f0ff",800)+
    t(69,179,"Digital",26,"#fff",700)+t(69,209,"spaces.",26,"#a991ff",700)+
    bar(69,230,111)+bar(69,241,94)+r(69,262,79,24,"#9b72ff",7)+t(79,278,"Explore",9,"#100b23",800)+
    r(470,166,125,215,"#0c1026",21,"#7666a7")+r(477,174,111,199,"#202045",16)+
    r(506,180,51,5,"#0d0c1d",3)+t(489,209,"FORMA",10,"#f5efff",800)+
    `<image href="/assets/terrain.svg" x="486" y="220" width="93" height="79" preserveAspectRatio="xMidYMid slice"/>`+
    t(488,321,"Digital spaces.",11,"#f5efff",700)+bar(488,334,68)+r(488,347,58,12,"#986cff",4)
  );
  if (id === "ai") return shell(
    frame(38,45,562,310,"NOVEX / AI workspace")+
    r(51,91,116,249,"#191a33",8)+t(63,112,"WORKSPACE",9,"#8184a5",700)+
    r(60,127,98,27,"#353060",6)+t(71,145,"Assistant",11,"#e4d8ff",700)+
    t(71,175,"Knowledge",10)+t(71,199,"Workflows",10)+t(71,223,"Review",10)+
    t(185,112,"Knowledge assistant",17,"#f5f2ff",700)+t(185,130,"Project workspace",10,"#8d91b4")+
    r(185,149,314,39,"#282343",9)+t(198,172,"Summarize the project notes.",11,"#ede8ff")+
    c(196,210,11,"#7957f5")+t(192,214,"✦",12,"#fff",700)+
    r(213,197,356,90,"#202541",9)+t(226,217,"Here are the key points",11,"#e5eaff",700)+
    bar(226,232,290,"#525875")+bar(226,243,254,"#525875")+bar(226,254,274,"#525875")+
    r(184,301,386,30,"#14182e",8,"#494766")+t(197,320,"Ask a follow-up…",10,"#9095b7")+c(552,316,9,"#8665ff")+t(548,320,"↑",11,"#fff",700)
  );
  if (id === "flow") return shell(
    frame(31,43,578,318,"Workflow / new enquiry")+
    Array.from({length: 17},(_,i)=>line(47+i*34,89,47+i*34,348,"#252541")).join("")+
    Array.from({length: 8},(_,i)=>line(42,102+i*32,596,102+i*32,"#252541")).join("")+
    `<path d="M190 180h36q12 0 12-12v-15q0-12 12-12h27m125 0h26q12 0 12 12v65q0 12 12 12h15" fill="none" stroke="#54d9ef" stroke-width="2.5" stroke-dasharray="5 4"/>`+
    r(65,154,126,53,"#232345",10,"#6764a7")+c(82,171,7,"#7860ff")+t(95,175,"Trigger",11,"#eeebff",700)+t(78,193,"New enquiry",10)+
    r(277,115,125,53,"#232345",10,"#6764a7")+c(294,132,7,"#9b72ff")+t(307,136,"Process",11,"#eeebff",700)+t(290,154,"Review details",10)+
    r(467,204,122,53,"#193140",10,"#4794ad")+c(484,221,7,"#48d5e8")+t(497,225,"Action",11,"#d9faff",700)+t(480,243,"Assign task",10)+
    r(70,285,150,42,"#191a32",9,"#494767")+t(83,302,"Workflow status",9,"#999dc1")+c(85,315,4,"#51ddc1")+t(96,319,"Ready to run",10,"#bcefe7")
  );
  if (id === "messages") return shell(
    r(172,20,270,373,"#090b19",32,"#625b92")+r(180,28,254,356,"#16222d",25)+
    r(180,28,254,54,"#233942",24)+r(180,58,254,24,"#233942")+c(207,55,15,"#7658e8")+
    t(202,60,"N",13,"#fff",800)+t(230,51,"NOVEX Studio",13,"#f2faff",700)+t(230,66,"Business conversation",9,"#a5c0c6")+
    r(194,105,184,53,"#263941",10)+t(205,123,"Hi! I need a new website.",11,"#e3f2f2")+t(205,140,"Can you help?",11,"#e3f2f2")+
    r(232,174,188,68,"#235446",10)+t(244,193,"Of course. What would",11,"#e0fff3")+t(244,209,"you like the site to do?",11,"#e0fff3")+t(244,228,"Team handoff available",9,"#94c9b7")+
    r(194,260,157,38,"#263941",10)+t(205,283,"Show our services.",11,"#e3f2f2")+
    r(193,331,226,32,"#263941",14)+t(206,351,"Write a message…",10,"#a8bac5")+c(405,347,10,"#3a9f7d")+t(401,351,"➜",10,"#e2fff2")
  );
  if (id === "creative") return shell(
    `<defs><linearGradient id="poster" x2="1" y2="1"><stop stop-color="#7c4bff"/><stop offset=".45" stop-color="#452191"/><stop offset="1" stop-color="#111634"/></linearGradient><linearGradient id="foil" x2="1" y2="1"><stop stop-color="#f4d4ff"/><stop offset=".3" stop-color="#a367ff"/><stop offset=".55" stop-color="#4a58ee"/><stop offset=".75" stop-color="#5de1ff"/><stop offset="1" stop-color="#6545e5"/></linearGradient></defs>`+
    `<g transform="rotate(-9 235 210)">`+r(86,61,265,302,"#24204b",9,"#6558a0")+r(97,72,243,280,"url(#poster)",4)+
    t(112,95,"NOVEX / CAMPAIGN STUDY",8,"#e9d5ff",700)+
    `<path d="M116 275C186 121 222 139 319 175L261 300C211 228 177 250 116 275Z" fill="url(#foil)"/><path d="M116 275C186 121 222 139 319 175" fill="none" stroke="#efd8ff" stroke-width="2"/>`+
    t(112,137,"FORM / 01",24,"#fff",800)+t(112,330,"A visual launch direction",10,"#f3dcff",600)+"</g>"+
    `<g transform="rotate(8 449 232)">`+r(343,114,191,232,"#242145",8,"#7864ad")+r(352,123,173,214,"#151633",4)+
    t(365,145,"SOCIAL / 02",9,"#c7b1ff",700)+
    `<path d="M365 273 453 158 512 195 424 315Z" fill="url(#foil)"/><path d="m365 273 88-115 59 37" fill="none" stroke="#d8ccff"/>`+
    t(365,322,"FORM",16,"#fff",800)+"</g>"
  );
  return shell(
    frame(32,45,576,318,"Operations / console")+
    r(45,90,113,259,"#1b1b35",8)+t(57,111,"OPERATIONS",9,"#a69bcf",700)+
    r(53,126,98,26,"#373057",5)+t(64,143,"Overview",11,"#e9dfff",700)+
    t(64,172,"Requests",10)+t(64,195,"Team",10)+t(64,218,"Reports",10)+
    t(175,115,"Request overview",17,"#f2efff",700)+
    r(175,130,178,78,"#24233f",9,"#494366")+t(187,151,"Active queue",10,"#b9b3d7",600)+
    bar(187,166,107,"#6b5ae0")+bar(187,177,77,"#4b9fd0")+
    r(365,130,223,78,"#202640",9,"#464c6c")+t(379,151,"Team activity",10,"#b9c6e7",600)+
    Array.from({length:13},(_,i)=>r(381+i*14,192-((i*11)%28+9),7,(i*11)%28+9,i%3?"#6057ce":"#57b7dc",2)).join("")+
    r(175,223,413,111,"#1b1e36",8,"#41425e")+t(188,244,"Recent requests",11,"#dfe4ff",700)+
    [0,1,2].map((i)=>line(188,254+i*22,574,254+i*22,"#353753")+c(195,265+i*22,4,["#9d76ff","#52bad6","#6d7af7"][i])+bar(207,262+i*22,95)+r(512,258+i*22,58,14,"#302b50",5)).join("")
  );
}

module.exports = { terrain, productVisual };