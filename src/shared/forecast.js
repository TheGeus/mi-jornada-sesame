(function(root){
'use strict';
function forecast({observed,worked,goal,pause,delta=0,eligible=false}){
 if(![observed,worked,goal,pause].every(Number.isInteger)||observed<0||observed>=1440||worked<0||goal<=0||pause<0||pause>=1440)return null;
 const remaining=Math.max(0,goal-worked);
 const noPause=observed+remaining;
 const planned=noPause+(remaining>0?pause:0);
 const adjustedRemaining=Math.max(0,goal-worked-delta);
 const adjusted=eligible&&Number.isInteger(delta)?observed+adjustedRemaining+(adjustedRemaining>0?pause:0):null;
 const valid=n=>n!==null&&n<1440?n:null;
 return {remaining,noPause:valid(noPause),planned:valid(planned),adjusted:valid(adjusted)};
}
function fresh(at,now=Date.now(),max=10*60000){const t=Date.parse(at);return Number.isFinite(t)&&now>=t&&now-t<=max;}
root.MJForecast={forecast,fresh};
})(globalThis);
