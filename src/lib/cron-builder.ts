export function buildCron(dialect:'linux'|'spring'|'quartz',mode:'interval'|'daily'|'weekdays'|'monthly',minute:number,hour:number,day:number,interval:number){
 const range=(v:number,min:number,max:number)=>Number.isInteger(v)&&v>=min&&v<=max;
 if(!['linux','spring','quartz'].includes(dialect)||!['interval','daily','weekdays','monthly'].includes(mode))throw Error('Unsupported schedule');
 if(mode==='interval'){if(!range(interval,1,59))throw Error('Interval must be 1–59 minutes');return dialect==='linux'?'*/'+interval+' * * * *':dialect==='spring'?'0 */'+interval+' * * * *':'0 0/'+interval+' * * * ?';}
 if(!range(minute,0,59)||!range(hour,0,23))throw Error('Invalid hour or minute');
 if(mode==='monthly'&&!range(day,1,31))throw Error('Day must be 1–31');
 const dom=mode==='monthly'?String(day):mode==='weekdays'&&dialect==='quartz'?'?':'*';
 const dow=mode==='weekdays'?'MON-FRI':dialect==='quartz'?'?':'*';
 const fields=[minute,hour,dom,'*',dow].join(' ');
 return dialect==='linux'?fields:'0 '+fields;
}
