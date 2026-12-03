const express=require('express'),{ExpressPeerServer}=require('peer');const app=express();
const srv=app.listen(9000,'127.0.0.1',()=>console.log('peer server on 127.0.0.1:9000'));
app.use('/',ExpressPeerServer(srv,{path:'/'}));
