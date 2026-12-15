/* ==================================================================
   MEDIA MANSION — ONE PRICE LIST FOR THE WHOLE SITE
   Used by /booking/ and /quote/. Change a price here and both pages
   update. (The plain-text price tables on the other pages are written
   out by hand, so update those too if a price here changes.)
   ================================================================== */
(function(){
'use strict';

/* ---------- 3D scan (Matterport Pro3) ----------
   max   = upper square-footage limit of the tier
   price = exact price (shown with cents on booking + quote)
   show  = rounded range shown on the public pages
   visit = estimated on-site time in hours [low, high]          */
const SCAN = [
  {max:1000,  price:195.10,  show:[180,210],   visit:[1,1]},
  {max:2000,  price:215.00,  show:[200,230],   visit:[1,1.5]},
  {max:3000,  price:315.60,  show:[290,340],   visit:[1.5,2]},
  {max:4000,  price:380.30,  show:[360,400],   visit:[2,3]},
  {max:5000,  price:485.50,  show:[440,530],   visit:[2,4]},
  {max:7000,  price:595.10,  show:[540,650],   visit:[3,6]},
  {max:10000, price:700.80,  show:[640,760],   visit:[4,8]},
  {max:12000, price:800.40,  show:[720,880],   visit:[4,9]},
  {max:15000, price:965.10,  show:[870,1060],  visit:[5,9]},
  {max:20000, price:1185.10, show:[1075,1300], visit:[5,9]},
  {max:25000, price:1475.60, show:[1350,1600], visit:[6,10]},
  {max:30000, price:1775.80, show:[1600,1950], visit:[7,10]},
  {max:35000, price:2255.10, show:[2100,2400], visit:[7,10]}
];
const SCAN_MAX = 35000;           // above this: custom quote

/* ---------- Video ----------
   Ranges cover shooting and editing time. min = minutes added
   to the visit [low, high].                                        */
const VIDEO = [
  {max:2000,  reel:[95,125],  full:[240,290], min:[15,30]},
  {max:4000,  reel:[110,140], full:[285,345], min:[20,40]},
  {max:8000,  reel:[125,160], full:[350,425], min:[30,60]},
  {max:15000, reel:[145,185], full:[425,515], min:[45,75]},
  {max:35000, reel:[165,210], full:[490,590], min:[60,90]}
];
const REEL_BOTH_FORMATS = [40,50];   // vertical + horizontal versions

/* ---------- Files ordered from Matterport after the scan ----------
   Matterport sets these from its own measurement of the interior.
   Prices below already include our ordering fee.
   Tiered files show a range from the client's tier to the next tier
   up, because Matterport's measurement often lands 5–10% higher.  */
const FILE_TIERS = [1000, 5000, 10000, 25000, 50000];   // CAD + BIM
const CAD = {          // 2D DWG drawing
  arch:      [125, 350, 650, 1275, 2475],
  furniture: [155, 440, 830, 1635, 3195],
  electrical:[155, 440, 830, 1635, 3195],
  all:       [190, 550, 1050, 2075, 4075]
};
const BIM = {          // 3D Revit model (LOD 200)
  arch:      [270, 800, 1800, 3575, 6875],
  furniture: [445, 1100, 2150, 4450, 8915],
  mep:       [645, 1550, 2500, 4975, 10275],
  all:       [705, 1890, 2850, 6025, 12315]
};
const SKETCH_TIERS = [2499, 4999, 9999, 25000];   // Matterport Sketch (claims)
const SKETCH = [55, 85, 170, 300];

/* Flat-price files and our own add-ons: [low, high] ranges          */
const FLAT = {
  floorplan: [50, 65],     // schematic floor plan (up to 25,000 sq ft)
  matterpak: [80, 95],
  e57:       [135, 155],
  trueplan:  [225, 250],
  pireport:  [35, 45],
  videdit_short60: [80, 80],
  videdit_1to3:    [150, 150],
  videdit_4to10:   [250, 400]
};

/* Our own fixed prices */
const FIXED = {
  vdusk:30, stage:35, clutter:25, stageClutter:50,
  kit:85, website:40, kitBundle:110, album:159, rush:75, holiday:100
};

/* Travel */
const TRAVEL = {
  originLat:40.0254, originLon:-75.2235,    // Manayunk, Philadelphia (Main Street)
  freeMiles:50, perMile:1.25,               // free within 50 driving miles; then $1.25 per one-way mile
  extendedMiles:40,                         // extended area: up to ~40 miles (about an hour) past the service area
  extendedFee:150,                          // added on top of the mileage fee in the extended area
  // Our service area, traced around Harrisburg, York, the upper Chesapeake, southern Delaware,
  // Cape May, the Jersey Shore, Perth Amboy, Morristown, the Delaware Water Gap and Hazleton. [lat, lon]
  area:[[40.948,-76.235],[41.027,-75.966],[41.076,-75.676],[41.095,-75.489],[41.068,-75.219],[41.005,-74.908],[40.958,-74.68],[40.887,-74.513],[40.792,-74.451],[40.665,-74.419],[40.585,-74.305],[40.49,-74.222],[40.483,-73.994],[40.443,-73.942],[40.3,-73.931],[40.062,-73.972],[39.824,-74.033],[39.585,-74.115],[39.379,-74.26],[39.204,-74.425],[39.108,-74.57],[38.981,-74.715],[38.886,-74.86],[38.87,-74.984],[38.814,-75.026],[38.798,-75.109],[38.71,-75.295],[38.607,-75.523],[38.63,-75.668],[38.725,-75.834],[38.812,-75.98],[38.82,-76.125],[38.947,-76.208],[39.122,-76.313],[39.201,-76.334],[39.296,-76.251],[39.392,-76.262],[39.503,-76.355],[39.598,-76.407],[39.613,-76.459],[39.709,-76.563],[39.788,-76.688],[39.899,-76.771],[40.057,-76.855],[40.216,-76.917],[40.343,-76.938],[40.423,-76.897],[40.51,-76.835],[40.534,-76.773],[40.709,-76.525],[40.836,-76.359]],
  // Never served, even in the extended area: New York (100-149), DC and its Maryland/Virginia suburbs.
  blockedZip:/^(1[0-4]\d|20[0-9]|22[0-3])/
};

/* Scheduling */
const HOURS = { firstStart:6, lastStart:17, endBy:19 };   // 24-hour clock, Eastern

/* ---------- helpers ---------- */
function scanTier(sqft){
  sqft = +sqft || 0;
  if(sqft<=0) return null;
  for(let i=0;i<SCAN.length;i++) if(sqft<=SCAN[i].max) return Object.assign({i},SCAN[i]);
  return {i:SCAN.length, custom:true, max:Infinity, price:null, visit:[10,12]};
}
function tierIndex(tiers, sqft){
  for(let i=0;i<tiers.length;i++) if(sqft<=tiers[i]) return i;
  return -1;
}
/* [low, high] for a tiered file: this tier and the next one up */
function tieredRange(table, tiers, sqft){
  const i = tierIndex(tiers, sqft);
  if(i<0) return null;                         // too big: custom quote
  return [table[i], table[Math.min(i+1, table.length-1)]];
}
function videoTier(sqft){
  for(const v of VIDEO) if(sqft<=v.max) return v;
  return VIDEO[VIDEO.length-1];
}
function money(n, cents){
  if(n==null) return '';
  const s = cents ? (+n).toFixed(2) : String(Math.round(n));
  const [w,d] = s.split('.');
  return '$'+w.replace(/\B(?=(\d{3})+(?!\d))/g,',')+(d?'.'+d:'');
}
function range(r, cents){
  if(!r) return '';
  return r[0]===r[1] ? money(r[0],cents) : money(r[0],cents)+'–'+money(r[1],cents);
}
function hours(h){
  if(h<1) return Math.round(h*60)+' min';
  const whole=Math.floor(h), m=Math.round((h-whole)*60);
  return whole+' hr'+(whole>1?'s':'')+(m?' '+m+' min':'');
}
/* Where an address falls: 'area' (our service area), 'extended' or 'out'. */
function inArea(lat, lon){
  const a=TRAVEL.area; let inside=false;
  for(let i=0,j=a.length-1;i<a.length;j=i++){
    const [yi,xi]=a[i], [yj,xj]=a[j];
    if((yi>lat)!==(yj>lat) && lon < (xj-xi)*(lat-yi)/(yj-yi)+xi) inside=!inside;
  }
  return inside;
}
function milesOutside(lat, lon){            // straight-line miles to the edge of the service area
  const a=TRAVEL.area, k=Math.cos(lat*Math.PI/180)*69.17, m=69;
  let best=Infinity;
  for(let i=0,j=a.length-1;i<a.length;j=i++){
    const ax=a[j][1]*k, ay=a[j][0]*m, bx=a[i][1]*k, by=a[i][0]*m, px=lon*k, py=lat*m;
    const dx=bx-ax, dy=by-ay, t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1)));
    best=Math.min(best, Math.hypot(px-ax-t*dx, py-ay-t*dy));
  }
  return best;
}
function travelZone(lat, lon, zip){
  if(zip && TRAVEL.blockedZip.test(String(zip))) return 'out';
  if(inArea(lat, lon)) return 'area';
  return milesOutside(lat, lon) <= TRAVEL.extendedMiles ? 'extended' : 'out';
}
/* Travel fee for a one-way driving distance in a zone. */
function travelFee(miles, zone){
  const mileage = miles>TRAVEL.freeMiles ? Math.ceil((miles*TRAVEL.perMile)/5)*5 : 0;
  return { mileage, extended: zone==='extended' ? TRAVEL.extendedFee : 0 };
}
function visitText(v){
  return v[0]===v[1] ? 'about '+hours(v[0]) : hours(v[0])+' to '+hours(v[1]);
}

window.MM_PRICING = {
  SCAN, SCAN_MAX, VIDEO, REEL_BOTH_FORMATS, FILE_TIERS, CAD, BIM,
  SKETCH_TIERS, SKETCH, FLAT, FIXED, TRAVEL, HOURS,
  scanTier, tieredRange, videoTier, money, range, hours, visitText,
  inArea, milesOutside, travelZone, travelFee
};
})();
