/** Strict SemVer 2.0.0 precedence, without numeric precision loss. */
export function compareSemver(a:string,b:string):number{
 const parse=(s:string)=>{
 if(s.length>1024)throw Error('Version too long');
 const m=/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/.exec(s);
 if(!m||m[0]!==s)throw Error('Expected strict MAJOR.MINOR.PATCH version');
 const pre=m[4]?.split('.')??[];
 if(pre.some(x=>/^0\d+$/.test(x)))throw Error('Numeric prerelease identifiers cannot have leading zeros');
 return {core:m.slice(1,4),pre};
 };
 const x=parse(a),y=parse(b);
 const cmp=(p:string,q:string)=>p===q?0:p<q?-1:1;
 const num=(p:string,q:string)=>p.length===q.length?cmp(p,q):Math.sign(p.length-q.length);
 for(let i=0;i<3;i++){const c=num(x.core[i],y.core[i]);if(c)return c;}
 if(!x.pre.length||!y.pre.length)return Math.sign(Number(!x.pre.length)-Number(!y.pre.length));
 for(let i=0;i<Math.min(x.pre.length,y.pre.length);i++){const p=x.pre[i],q=y.pre[i],pn=/^\d+$/.test(p),qn=/^\d+$/.test(q);const c=pn&&qn?num(p,q):pn!==qn?pn?-1:1:cmp(p,q);if(c)return c;}
 return Math.sign(x.pre.length-y.pre.length);
}
