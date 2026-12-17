// ===== cast test page: 6 views by floor(t)
scene.background=new THREE.Color('#79bff5');scene.fog=new THREE.Fog(0xbfdcf0,80,500);
{const g=add(scene,new THREE.PlaneGeometry(1200,1200),LM('#5fbf3a'));g.rotation.x=-PI/2;g.castShadow=false;}
const XT_sun=(x,z)=>{sun.position.set(x+18,34,z+22);sun.target.position.set(x,0,z);};
const XT_cam=(p,l,f)=>{camera.position.set(...p);camera.lookAt(...l);PU.F.value=f;PU.K.value=16;camera.updateMatrixWorld(true);};
function update(t){X_hideAll();const v=Math.floor(t),u=t-v;
  if(v===0){XT_cam([.9,1.45,3.3],[0,1.25,0],3.4);XT_sun(0,0);const P=X_P.axeman,sw=u;pput(P,0,0);prun(P,t,[[0,'hips',{...X_axePose(sw),eyes:'angry',brow:'angry',mouthS:'teeth',mouth:.5}]]);X_axe(P,sw);}
  if(v===1){XT_cam([0,1.4,10.5],[0,1.05,0],10.5);XT_sun(0,0);
    pput(X_P.farmer1,-1.6,0);prun(X_P.farmer1,t,[[0,'hips',{...X_musketPose('port'),eyes:'angry',brow:'angry',mouthS:'teeth',mouth:.4}]]);X_musket(X_P.farmer1,'port');
    pput(X_P.farmer2,.1,.3);prun(X_P.farmer2,t,[[0,'shout',{...X_musketPose('shoulder')}]],{ph:1});X_musket(X_P.farmer2,'shoulder');
    pput(X_P.wife,1.7,-.4);prun(X_P.wife,t,[[0,'fork',{eyes:'angry',brow:'angry',smile:-.5}]],{ph:2});
    pput(X_P.dutchOff,-.4,-2.2);prun(X_P.dutchOff,t,[[0,'point',{eyes:'angry',mouth:.6}]],{ph:3});}
  if(v===2){XT_cam([0,1.4,10.5],[0,1.05,0],10.5);XT_sun(0,0);
    pput(X_P.frenchOff,-1.3,0);prun(X_P.frenchOff,t,[[0,'lookout',{eyes:'smug',smirk:1}]]);
    pput(X_P.french1,.6,-.6);prun(X_P.french1,t,[[0,'hips',{...X_musketPose('shoulder'),eyes:'open'}]],{ph:1});X_musket(X_P.french1,'shoulder');
    pput(X_P.french2,2.0,.2);prun(X_P.french2,t,[[0,'hips',{hL:[150,720],eyes:'open',smile:.3}]],{ph:2});X_flag(X_P.french2,t);}
  if(v===3){XT_cam([34,40,24],[0,0,-26],60);XT_sun(0,-26);X_ARMY.set(t,{x:0,z:-4,rows:16,cols:30,yaw:0,march:1.2,blocks:[{dx:1,dz:-27},{dx:-1,dz:-54}]});}
  if(v===4){XT_cam([2.5,1.1,9],[0,1.4,0],9.5);XT_sun(0,0);X_ARMY.set(t,{x:0,z:0,rows:14,cols:24,yaw:0,march:1.2,t0:4});}
  if(v===5){XT_cam([10,6,16],[0,1,-4],18);XT_sun(0,0);X_ARMY.set(t,{x:0,z:0,rows:14,cols:24,yaw:0,state:'stop',t0:4.6});}
}
document.getElementById('bg')?.remove();document.getElementById('glow')?.remove();
window.renderAt=t=>{update(t);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.STAT=()=>renderer.info.render;window.ready=true;
