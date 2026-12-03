import fs from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:J='/output'}=process.env;
const E=c=>({e:c});
const e=v=>v&&typeof v.e=='string';
const k=(c,r)=>r*32+c;
const g=s=>({c:s.charCodeAt(0)-64,r:+s.slice(1)});
const TR=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
function t(s){const o=[];let a=0;TR.lastIndex=0;while(a<s.length){TR.lastIndex=a;const m=TR.exec(s);if(!m){if(!s.slice(a).trim())break;throw 0;}a=TR.lastIndex;if(m[1]!=null)o.push(['n',+m[1]]);else if(m[2]!=null)o.push(['s',m[2].slice(1,-1).replaceAll('""','"')]);else if(m[3]!=null){const d=m[3].replaceAll('$','').split(':'),u=g(d[0]),q=d.length==1?u:g(d[1]);o.push(['r',Math.min(u.c,q.c),Math.min(u.r,q.r),Math.max(u.c,q.c),Math.max(u.r,q.r)]);}else if(m[4]!=null)o.push(['w',m[4].toUpperCase()]);else o.push(['o',m[5]]);}return o;}
const c=s=>s[0]=="'"?s.slice(1):{TRUE:true,FALSE:false}[s]??(/^-?\d+(\.\d+)?$/.test(s)?+s:s);
const W=t=>{const o=[];for(const l of t.split('\n')){if(!l)continue;const b=l.indexOf('\t');o.push({ref:l.slice(0,b),...g(l.slice(0,b)),content:l.slice(b+1)});}return o;};
const X=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
function Y(cells){
 const at=new Map();
 for(const cl of cells){const f=cl.content[0]=='=';at.set(k(cl.c,cl.r),{f,tok:f?t(cl.content.slice(1)):null,v:f?undefined:c(cl.content)});}
 const fs=[...at.values()].filter(x=>x.f);
 const dp=c=>{const o=[];for(const x of c.tok)if(x[0]=='r')for(let j=x[2];j<=x[4];j++)for(let n=x[1];n<=x[3];n++){const d=at.get(k(n,j));if(d&&d.f)o.push(d);}return o;};
 const circ=new Set();
 for(const f of fs){const st=dp(f),sn=new Set();while(st.length){const x=st.pop();if(x==f){circ.add(f);break;}if(!sn.has(x)){sn.add(x);st.push(...dp(x));}}}
 const f=x=>isFinite(x)?x:E('#NUM!');
 const V=(c,q)=>{const x=at.get(k(c,q));if(!x)return null;if(!x.f)return x.v;if(circ.has(x))return E('#CIRC!');return x.v??=D(P(x.tok)??0);};
 const D=a=>Array.isArray(a)?a[0]+a[1]==a[2]+a[3]?V(a[0],a[1]):E('#VALUE!'):a;
 const Q=a=>Array.isArray(a)?a:null;
 const L=q=>{const o=[];for(let d=q[1];d<=q[3];d++)for(let c=q[0];c<=q[2];c++)o.push(V(c,d));return o;};
 const N=v=>{v=D(v);if(typeof v=='number')return v;if(v===null)return 0;if(e(v))return v;if(typeof v=='boolean')return v?1:0;const m=X.exec(v);if(!m)return E('#VALUE!');return +m[1]/(m[2]?100:1);};
 const T=v=>{v=D(v);if(typeof v=='string')return v;if(v===null)return '';if(e(v))return v;if(typeof v=='boolean')return v?'TRUE':'FALSE';return ''+(+v.toPrecision(15));};
 const B=v=>{v=D(v);if(typeof v=='boolean')return v;if(e(v))return v;if(v==null)return false;if(typeof v=='number')return v!==0;return{TRUE:true,FALSE:false}[v.toUpperCase()]??E('#VALUE!');};
 const R=v=>typeof v=='number'?0:typeof v=='string'?1:2;
 const O=(a,b)=>{if(a===null)a=[0,'',false][R(b)];if(b===null)b=[0,'',false][R(a)];const x=R(a),y=R(b);if(x!==y)return x<y?-1:1;if(x==1){a=a.toLowerCase();b=b.toLowerCase();}return a<b?-1:a>b?1:0;};
 const M=a=>{const o=[];for(const x of a){const q=Q(x);for(const s of q?L(q):[N(x)]){if(e(s))return s;if(!q||typeof s=='number')o.push(s);}}return o;};
 const U=(a,l,q)=>{let d=-1,j=-1;for(const x of l){j++;if(x===null||e(x)||R(x)!=R(a))continue;const s=O(x,a);if(q==0){if(s==0)return j;}else if(q*s<=0)d=j;else break;}return d;};
 const w=a=>e(a)?a:Math.trunc(a);
 const C=(f,l,h)=>a=>a.length<l||a.length>h?E('#VALUE!'):f(a);
 const ag=(a,f)=>{const x=M(a);return e(x)?x:x.length?x.reduce(f):0;};
 const F={
  SUM:a=>{const s=ag(a,(m,s)=>m+s);return e(s)?s:f(s);},
  AVERAGE:a=>{const x=M(a);if(e(x))return x;return x.length?f(ag(a,(m,s)=>m+s)/x.length):E('#DIV/0!');},
  MIN:a=>ag(a,(m,s)=>s<m?s:m),
  MAX:a=>ag(a,(m,s)=>s>m?s:m),
  COUNT:a=>{let q=0;for(const x of a){const s=Q(x);if(s){for(const d of L(s))q+=typeof d=='number';continue;}q+=x!==null&&!e(N(x));}return q;},
  IF:C(a=>{const q=B(a[0]);if(e(q))return q;if(q)return a[1];return a.length==3?a[2]:false;},2,3),
  VLOOKUP:C(a=>{let q=D(a[0]);if(e(q))return q;if(q===null)return E('#N/A');const s=Q(a[1]);if(!s)return E('#VALUE!');const d=w(N(a[2]));if(e(d))return d;const h=a.length<4||B(a[3]);if(e(h))return h;if(d<1||d>s[2]-s[0]+1)return E(d<1?'#VALUE!':'#REF!');const j=U(q,L([s[0],s[1],s[0],s[3]]),h?1:0);if(j<0)return E('#N/A');return V(s[0]+d-1,s[1]+j);},3,4),
  INDEX:C(a=>{const q=Q(a[0]);if(!q)return E('#VALUE!');let d=w(N(a[1])),h=1;if(e(d))return d;if(a.length==3){h=w(N(a[2]));if(e(h))return h;}else if(q[1]==q[3]&&q[2]>q[0]){h=d;d=1;}if(d<1||h<1)return E('#VALUE!');if(d>q[3]-q[1]+1||h>q[2]-q[0]+1)return E('#REF!');return V(q[0]+h-1,q[1]+d-1);},2,3),
  MATCH:C(a=>{let q=D(a[0]);if(e(q))return q;if(q===null)return E('#N/A');const s=Q(a[1]);if(!s)return E('#VALUE!');let d=a.length==3?w(N(a[2])):1;if(e(d))return d;d=Math.sign(d);if(s[1]!=s[3]&&s[0]!=s[2])return E('#N/A');const j=U(q,L(s),d);return j<0?E('#N/A'):j+1;},2,3),
  CONCAT:a=>{let s='';for(const x of a){const q=Q(x);for(const d of q?L(q):[x]){const h=T(d);if(e(h))return h;s+=h;}}return s;},
  LEFT:C(a=>sd(a,1),1,2),RIGHT:C(a=>sd(a,0),1,2),
  LEN:C(a=>{const q=T(a[0]);return e(q)?q:q.length;},1,1),
  DATE:C(a=>{const q=[];for(const x of a){const s=w(N(x));if(e(s))return s;q.push(s);}const[y,m,d]=q;if(y<1900||y>9999)return E('#NUM!');const s=Math.round(Date.UTC(y,m-1,d)/864e5+25569);if(s<61||s>2958465)return E('#NUM!');return s;},3,3),
  YEAR:C(a=>h(a,0),1,1),MONTH:C(a=>h(a,1),1,1),DAY:C(a=>h(a,2),1,1)
 };
 function sd(a,l){const q=T(a[0]);if(e(q))return q;const d=a.length==2?w(N(a[1])):1;if(e(d))return d;if(d<0)return E('#VALUE!');return l?q.slice(0,d):q.slice(q.length-d);}
 function h(a,j){let q=N(a[0]);if(e(q))return q;q=Math.floor(q);if(q<61||q>2958465)return E('#NUM!');const t=new Date((q-25569)*864e5);return [t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate()][j];}
 function b(op,a,d){a=D(a);d=D(d);if(op=='&'){const s=T(a);if(e(s))return s;const h=T(d);return e(h)?h:s+h;}if(op[0]=='='||op[0]=='<'||op[0]=='>'){if(e(a))return a;if(e(d))return d;const s=O(a,d);return{'=':s===0,'<>':s!==0,'<':s<0,'>':s>0,'<=':s<=0,'>=':s>=0}[op];}const x=N(a);if(e(x))return x;const y=N(d);if(e(y))return y;if(op=='/')return y===0?E('#DIV/0!'):f(x/y);if(op=='^'){if(x==0&&y<=0)return E(y<0?'#DIV/0!':'#NUM!');return f(Math.pow(x,y));}return f({'+':x+y,'-':x-y,'*':x*y}[op]);}
 function P(z){
  let i=0;
  const o=v=>z[i]&&z[i][0]=='o'&&z[i][1]==v;
  function u(p){
   let x=z[i++],a;
   if(x[0]=='n'||x[0]=='s')a=x[1];
   else if(x[0]=='r')a=x.slice(1);
   else if(x[0]=='w'){
    if(o('(')){i++;const q=[];if(!o(')'))do{q.push(u(0));}while(o(',')&&i++);if(!o(')'))throw 0;i++;a=F[x[1]]?F[x[1]](q):E('#NAME?');}
    else a={TRUE:true,FALSE:false}[x[1]]??E('#NAME?');
   }
   else if(x[0]=='o'&&x[1]=='('){a=u(0);if(!o(')'))throw 0;i++;}
   else if(x[0]=='o'&&'-+'.includes(x[1])){const q=u(7);if(x[1]=='+')a=D(q);else a=N(q),a=e(a)?a:-a;}
   else throw 0;
   for(;;){
    const y=z[i];
    if(!y||y[0]!='o'||y[1]==')'||y[1]==',')break;
    if(y[1]=='%'){i++;a=N(a),a=e(a)?a:a/100;continue;}
    const j='^*/+-&'.indexOf(y[1]),q=j<0?2:6-((j+1)>>1);
    if(q<p)break;
    i++;a=b(y[1],a,u(q+1));
   }
   return a;
  }
  const a=u(0);
  if(i<z.length)throw 0;
  return a;
 }
 return q=>{const{c,r}=g(q);return D(V(c,r));};
}
const G=v=>e(v)?v.e:v===true?'TRUE':v===false?'FALSE':typeof v=='string'?JSON.stringify(v):''+v;
fs.readdirSync(I).forEach(id=>{const cells=W(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8'));const sh=Y(cells);fs.mkdirSync(J+'/'+id,{recursive:true});fs.writeFileSync(J+'/'+id+'/values.txt',cells.filter(x=>x.content[0]=='=').map(x=>x.ref+'\t'+G(sh(x.ref))+'\n').join(''));});
