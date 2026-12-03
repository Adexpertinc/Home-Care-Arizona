(function(){var f=document.querySelector('.ctf');if(!f)return;var s=[].slice.call(f.querySelectorAll('.ctf-step')),d=f.querySelectorAll('.ctf-steps li');
function ok(st){var bad=[].slice.call(st.querySelectorAll('input,textarea')).filter(function(x){return !x.checkValidity();})[0];if(bad){bad.reportValidity();return false;}return true;}
function go(n){s.forEach(function(x,i){x.hidden=i!==n;});[].forEach.call(d,function(x,i){x.className=i<n?'done':(i===n?'on':'');});var i=s[n].querySelector('input');if(i)i.focus({preventScroll:true});}
f.querySelector('.ctf-next').addEventListener('click',function(){if(ok(s[0]))go(1);});
f.querySelector('.ctf-back').addEventListener('click',function(){go(0);});
f.addEventListener('submit',function(e){if(!ok(s[0])){e.preventDefault();go(0);ok(s[0]);return;}if(!ok(s[1]))e.preventDefault();});})();
