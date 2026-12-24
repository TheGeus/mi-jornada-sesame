chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
 if(sender.id!==chrome.runtime.id||msg?.type!=='parse-offscreen')return;
 try{reply({data:SesameParser.read(new DOMParser().parseFromString(msg.html,'text/html'),msg.url)});}catch{reply({data:null});}
});
