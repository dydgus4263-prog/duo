// 시험용: 파일 서버. config.js만 데이터베이스 에뮬레이터 주소로 바꿔 준다.
const h=require('http'),f=require('fs'),d=require('path').join(__dirname,'..');
h.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/config.js'){r.setHeader('content-type','text/javascript');return r.end("window.DUO_DB='http://127.0.0.1:9000?ns=demo-duo-default-rtdb';window.DUO_ICE=[];"+(process.env.NORTC?'window.RTCPeerConnection=undefined;':''))}
if(p==='/')p='/index.html';try{r.setHeader('content-type',{html:'text/html',css:'text/css',js:'text/javascript',woff2:'font/woff2',png:'image/png',jpg:'image/jpeg'}[p.split('.').pop()]||'text/plain');r.end(f.readFileSync(d+p))}catch{r.statusCode=404;r.end()}}).listen(+process.env.PORT||8123,'127.0.0.1')
