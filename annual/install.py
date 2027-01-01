from pathlib import Path
import sys,json,subprocess
base=Path(__file__).parent
root=Path(sys.argv[1])/'app/src/main'
assets=root/'assets'
def edit(p,a,b):
 s=p.read_text()
 assert s.count(a)==1,a
 p.write_text(s.replace(a,b))
edit(root/'java/com/example/ChatManager.java','    private String uid()', (base/'bridge.java.txt').read_text()+(base/'profile.java.txt').read_text()+'\n    private String uid()')
edit(assets/'chat.js','function showProfile(peerView){',"""window.annualPhoto=async f=>{let v=await imageData(f,256,.82,true);if(v.length>100000)v=await imageData(f,160,.65,true);if(v.length>100000||!v.startsWith('data:image/jpeg;base64,'))throw Error();return v};
window.chatExtras=()=>showProfile(true,true);
function showProfile(peerView,extra=false){if(!extra&&window.annualOpen&&uid){closeSheet();window.annualOpen(peerView);return;}""")
edit(assets/'index.html','Nombre, descripción y foto','Identidad y conocimiento')
(assets/'annual.css').write_text((base/'ui.css').read_text())
edit(assets/'chat.js','uid=id;','uid=id;window.annualSession?.(uid);')
game=assets/'games-hub.js'
edit(game,"$('openSudomint').onclick=()=>route('p17')","$('openSudomint').onclick=()=>window.annualStartSudoku(()=>route('p17'))")
edit(game,'localStorage.getItem(key)' ,'window.annualSudokuRead()')
edit(game,'localStorage.setItem(key,d.raw)','window.annualSudokuSave(d.raw)')
edit(game,'window.IsmaSudomint={enter,leave,back};','window.IsmaSudomint={enter,leave,back,reset(){leave();frame?.remove();frame=null;ready=false;}};')
edit(assets/'index.html','<script src="games-hub.js"></script>','<script src="games-hub.js"></script><link rel="stylesheet" href="annual.css"><script src="annual.js"></script>')
edit(assets/'index.html','<button class="game-cover sudo" id="openSudomint"', '<button class="btn" id="annualMenu" style="grid-column:1/-1">¿CUÁNTO ME CONOCES?</button><button class="game-cover sudo" id="openSudomint"')
edit(assets/'index.html','<div class="box" id="th"><div class="lgh">HERRAMIENTAS</div>','<div class="box" id="th"><div class="lgh">HERRAMIENTAS</div><button id="annualCreator" type="button" class="btn">CREAR TEST</button>')
player=(base/'player.html').read_text()
(assets/'annual.js').write_text((base/'hub.js').read_text().replace('null/*PLAYER*/',json.dumps(player,ensure_ascii=False)))
for f in ['annual.js','games-hub.js','chat.js']:subprocess.run(['node','--check',assets/f],check=True)
