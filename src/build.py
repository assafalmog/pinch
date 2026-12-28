#!/usr/bin/env python3
"""Put src/ into index.html, then name the published copy by its content.

index.html holds the bundled game. Two things are added to it here:
  HOOKS   small edits inside the bundle, so that the layer in src/ can add levels, scenes and a map.
          The first item may be a tuple: the original text, then texts older builds put there
  layer   everything between the two <!--more--> marks, replaced from src/ on every build
sw.js is pointed at the new game-<hash>.html, so installed copies update.
"""
import base64, glob, hashlib, os, re

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
read = lambda p: open(p, encoding='utf8').read()

HOOKS = [
    # a level can bring its own route map, paving and life
    ('let t=s==="city"?Sg:Zg;', 'let t=cf[s].nav?cf[s].nav():s==="city"?Sg:Zg;'),
    ('Te({terrain:1,city:Cl==="city"})', 'Te({terrain:1,city:Cl!=="beach"})'),
    ('let a=this.city=i.id==="city";', 'let a=this.city=i.id!=="beach";'),
    ('U.city=s==="city",U.life=Qn', 'U.city=s!=="beach",U.life=Qn'),
    # goals: none while a scene or a lesson holds them back
    (('N1=()=>Pe.order.find(', 'N1=()=>U.hold?-1:Pe.order.find('), 'N1=()=>U.hold||U.quest?-1:Pe.order.find('),
    (('KU=()=>{let s=U.sites[U.goal];', 'KU=()=>{if(U.hold||U.free){U.goal=-1;return}let s=U.sites[U.goal];'), 'KU=()=>{if(U.hold||U.free||U.quest){U.goal=-1;return}let s=U.sites[U.goal];'),
    ('let s=Yf(G.p,U.goal);return s?', 'let s=U.goal<0?null:Yf(G.p,U.goal);return s?'),
    # bosses
    ('...s.boss==="shrimp"?{hp:5,k:2.7}:{}', '...s.boss==="shrimp"?{hp:5,k:2.7}:{},...s.big'),
    ('a!=null&&a.boss?25:', 'a!=null&&a.boss?a.cam??25:'),
    ('Us.lerp(Ye.set(a.p.x,_s+2.2,a.p.z),.25)', 'Us.lerp(Ye.set(a.p.x,_s+(a.eyeY??2.2),a.p.z),a.eyeK??.25)'),
    ('let Y=U.state==="play"?U.sites[U.goal]:null;', 'let Y=U.state==="play"&&!U.cut?U.sites[U.goal]:null;'),
    # what happens after the fourth and after the last bomb
    ('s.last?(U.winT=2.2,U.play=!1):', 's.last&&Pe.finale&&Pe.finale(s)?0:s.last?(U.winT=2.2,U.play=!1):U.done===4&&Pe.four?Pe.four():'),
    ('n.last?U.done===4&&Tf(n):', 'n.last?U.done>=4&&Tf(n):'),
    # scenes
    ('function lb(s){', 'function lb(s){if(U.cut.run)return U.cut.run(s);'),
    ('function ub(s){', 'function ub(s){if(U.cut.cam)return U.cut.cam(s,an,Us);'),
    ('U.state==="intro"&&U.city&&Yb(s)', 'U.state==="intro"&&(Pe.arrive?Pe.arrive(bt((U.introT/Pe.flyT-.55)/.45),s):U.city&&Yb(s))'),
    ('fb(s==="city"?"THE CITY":"PINCH",', 'fb(cf[s].title??(s==="city"?"THE CITY":"PINCH"),'),
    ('Bt("end").classList.add("off"),B1(Pe.next)', 'Bt("end").classList.add("off"),Pe.after?Pe.after():B1(Pe.next)'),
    ('Uy(t),_Y(Math.min(t,1/20))', 'Uy(t),U.pause||_Y(Math.min(t,1/20))'),
    # free play and creatures that were already earned
    ('U.have=[...Pe.have]', 'U.have=U.all?U.all(Pe.have):[...Pe.have]'),
    ('U.sites=Pe.sites.map(', 'U.sites=(U.free?[]:Pe.sites).map('),
    ('U.open=re(U.open,U.done>=4?1:0', 'U.open=re(U.open,U.done>=4||U.free?1:0'),
    # the camera looks a little further up, so that the distance is in view
    ('l=.36+Sf+', 'l=.29+Sf+'),
    ('Us.set(G.p.x+u*3.5,_s+2.4,G.p.z+h*3.5)', 'Us.set(G.p.x+u*3.5,_s+(c?2.8:4.2),G.p.z+h*3.5)'),
    # light: the sun, the clouds and the sea take their colour from the level; a level can be built again
    ('float s=max(0.,dot(d,uSun)); c+=vec3(1.,.86,.6)*(', 'float s=max(0.,dot(d,uSun)); c+=uSunC*('),
    ('c=mix(c,mix(vec3(1.,.985,.95),vec3(.72,.83,.95),l*.75),m*.93)', 'c=mix(c,mix(vec3(1.,.985,.95),vec3(.72,.83,.95),l*.75)*uCloud,m*.93)'),
    ('varying vec3 p; uniform float uT; uniform vec3 uSun; uniform sampler2D uPaint;', 'varying vec3 p; uniform float uT; uniform vec3 uSun,uSunC,uCloud; uniform sampler2D uPaint;'),
    ('vec3 deep=mix(vec3(.10,.80,.78),vec3(.02,.33,.58),smoothstep(1.,15.,D));', 'vec3 deep=mix(vec3(.10,.80,.78),vec3(.02,.33,.58),smoothstep(1.,15.,D))*uSeaC;'),
    ('uniform float uT,uFar; uniform vec3 uSun; uniform sampler2D uPaint;', 'uniform float uT,uFar; uniform vec3 uSun,uSeaC; uniform sampler2D uPaint;'),
    ('function H1(s){Pe.id!==s?', 'function H1(s){Pe.id!==s||U.dirty?'),
]
OLD = ('Object.assign(U,{LAND:cf,MODELS:qm,KINDS:jU,put:ue,say:Xe,goalText:QU,bump:lf,fade:fb,'
       'heartsUI:UY,burst:gy,noise:Rr,step01:Ot,turnTo:Pn,ease:re,load:H1,')
EXPOSE = (('Object.assign(U,{load:H1,', OLD), OLD.replace('Object.assign(U,{', 'we.uCloud={value:Ar("#fff")},we.uSunC={value:new O.Color(1,.86,.6)},we.uSeaC={value:Ar("#fff")},'
          'Object.assign(U,{uni:we,hemi:RY,sun:En,SUN:ly,AIR:wf,SEA:ry,air:$s,'))
TICK = ('U.cut&&U.state==="play"&&lb(s)', 'U.more&&U.more(s),U.cut&&U.state==="play"&&lb(s)')
RESET = ('Bt("n").textContent=0}', 'Bt("n").textContent=0,U.onReset&&U.onReset()}')

page = read('index.html')
for old, new in [*HOOKS, EXPOSE, TICK, RESET]:
    if new in page:
        continue
    found = [o for o in ((old,) if isinstance(old, str) else old) if page.count(o) == 1]
    assert found, f'no single place for the hook: {old}'
    page = page.replace(found[-1], new)

scripts = ''.join(read(f'src/{f}') for f in ('models.js', 'things.js', 'school.js', 'story.js', 'mood.js', 'quests.js', 'map.js'))
pics = ''.join(f"#m-{n} i{{background-image:url(data:image/jpeg;base64,{base64.b64encode(open(f'src/pics/{n}.jpg', 'rb').read()).decode()})}}\n" for n in ('beach', 'sea', 'city', 'school'))
pics += "".join(f"#quests .{os.path.basename(p)[:-4]}{{background-image:url(data:image/jpeg;base64,{base64.b64encode(open(p, chr(114)+chr(98)).read()).decode()})}}\n" for p in sorted(glob.glob("src/pics/pr*.jpg")))
layer = f"<!--more-->\n<style>\n{read('src/more.css')}{pics}</style>\n{read('src/more.html')}<script>\n{scripts}</script>\n<!--/more-->"
if '<!--more-->' not in page:
    assert page.count('</body>') == 1
    page = page.replace('</body>', '<!--more--><!--/more-->\n</body>')
page = re.sub(r'<!--more-->.*?<!--/more-->', lambda _: layer, page, flags=re.S)

tag = hashlib.sha256(page.encode()).hexdigest()[:12]
for f in glob.glob('game-*.html'):
    os.remove(f)
for name in ('index.html', f'game-{tag}.html'):
    open(name, 'w', encoding='utf8').write(page)
sw = re.sub(r'pinch-[0-9a-f]{12}', f'pinch-{tag}', read('sw.js'))
open('sw.js', 'w', encoding='utf8').write(re.sub(r'game-[0-9a-f]{12}', f'game-{tag}', sw))
print('built', f'game-{tag}.html')
