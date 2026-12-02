"""Build the private Ismamint soundtrack as deterministic Mintya PHXM maps."""
import argparse, hashlib, io, json, math, random, re, struct, subprocess, tempfile, zipfile
from pathlib import Path, PurePosixPath
import numpy as np
from scipy.signal import find_peaks

SR=22050
HOP=220
N=1024
EXPECTED=56

def js_data(z, name, prefix):
    entry=next(p for p in z.namelist() if p.endswith('/'+name))
    s=z.read(entry).decode('utf-8-sig')
    return json.JSONDecoder().raw_decode(s.split(prefix,1)[1].lstrip())[0]

def analyze(path, rhythm):
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-ac','1','-ar',str(SR),'-f','f32le','-'])
    y=np.frombuffer(raw,dtype='<f4')
    duration=len(y)/SR
    if duration<5: raise ValueError('Invalid audio')
    frames=np.lib.stride_tricks.sliding_window_view(np.pad(y,(N//2,N//2)),N)[::HOP]
    window=np.hanning(N)
    flux=[]; energy=[]
    prev=np.zeros(N//2+1)
    for start in range(0,len(frames),2048):
        part=frames[start:start+2048]
        spec=np.log1p(np.abs(np.fft.rfft(part*window,axis=1))*10)
        diff=np.maximum(0,np.diff(np.vstack([prev,spec]),axis=0))
        flux.extend((diff[:,:9].mean(axis=1)*.6+diff[:,9:90].mean(axis=1)*.25+diff[:,90:].mean(axis=1)*.15).tolist())
        energy.extend(np.sqrt(np.mean(part**2,axis=1)).tolist())
        prev=spec[-1]
    f=np.array(flux); e=np.array(energy)
    f/=max(np.quantile(f,.97),1e-6)
    e/=max(np.quantile(e,.95),1e-6)
    peaks,_=find_peaks(f,distance=8,prominence=.08,height=.10)
    times=peaks*HOP/SR
    mask=(times>.4)&(times<duration-.2)&(e[peaks]>.035)
    peaks=peaks[mask]; times=times[mask]
    strength=np.clip(f[peaks],0,2)
    bpm=float(rhythm.get('bpm') or 0)
    if not 45<=bpm<=220:
        intervals=np.diff(times)
        plausible=intervals[(intervals>.28)&(intervals<1.3)]
        bpm=60/np.median(plausible) if len(plausible) else 100
    while bpm<70: bpm*=2
    while bpm>180: bpm/=2
    density=len(times)/duration
    intensity=float(np.mean(np.clip(e,0,1)))
    complexity=.40*min(1,density/6)+.35*(bpm-70)/110+.25*intensity
    return dict(duration=duration,bpm=bpm,complexity=complexity,times=times,strength=strength,energy=e,flux=f,rhythm=rhythm)

def chart(a, level, seed):
    q=(level-1)/(EXPECTED-1)
    # Gradual density and movement caps; actual onsets are selected, never uniform random time.
    rate=.85+3.05*q
    min_gap=.31-.16*q
    speed=2.7+4.6*q # world units/sec, bounded on all devices
    duration=a['duration']; times=a['times']; strengths=a['strength']
    e=a['energy']; rng=random.Random(seed)
    beat_times=np.array(a['rhythm'].get('beats',[]),dtype=float)
    candidates=[]
    for t,s in zip(times,strengths):
        j=min(len(e)-1,round(t*SR/HOP))
        local=float(np.clip(e[j],0,1))
        if local<.045: continue
        near=False
        if len(beat_times):
            k=np.searchsorted(beat_times,t)
            near=any(abs(beat_times[i]-t)<.085 for i in (k-1,k) if 0<=i<len(beat_times))
        weight=float(s)+(.38 if near else 0)+.18*local
        candidates.append((float(t),weight,local))
    # Allocate a variable note budget per 4 seconds, leaving quieter sections room to breathe.
    selected=[]
    for start in np.arange(0,duration,4.):
        group=[v for v in candidates if start<=v[0]<start+4]
        if not group: continue
        intensity=float(np.mean([v[2] for v in group]))
        budget=max(1,round(4*rate*(.42+.68*intensity)))
        accepted=[]
        for v in sorted(group,key=lambda x:(-x[1],x[0])):
            if all(abs(v[0]-x[0])>=min_gap for x in accepted) and (not selected or v[0]-selected[-1][0]>=min_gap):
                accepted.append(v)
                if len(accepted)>=budget: break
        selected.extend(sorted(accepted))
    if len(selected)<5: raise ValueError('Too few detected musical notes')
    # Repeated phrases and smooth arcs, with reachability checked on each transition.
    patterns=[[(0,0),(0,1),(1,1),(1,0),(1,-1),(0,-1),(-1,-1),(-1,0),(-1,1),(0,0)],
              [(-1,-1),(0,0),(1,1),(1,0),(0,0),(-1,1),(-1,0),(0,-1),(1,-1),(0,0)],
              [(0,0),(-1,0),(0,1),(1,0),(0,-1),(-1,0),(1,0),(0,0)]]
    result=[]; last=(0.,0.); last_t=0.; path=patterns[0]
    for i,(t,weight,local) in enumerate(selected):
        phrase=i//8
        if i%8==0: path=patterns[(phrase//2+rng.randrange(2))%len(patterns)]
        x,y=path[i%len(path)]
        if phrase%4>=2: x=-x
        radius=.56+.44*q
        goal=(x*radius,y*radius)
        dt=t-last_t
        max_dist=max(0.,dt*speed*.88)
        dist=math.dist(last,goal)
        if dist>max_dist and dist>0:
            k=max_dist/dist; goal=(last[0]+(goal[0]-last[0])*k,last[1]+(goal[1]-last[1])*k)
        ms=int(round(t*1000))
        result.append((ms,round(goal[0],4),round(goal[1],4)))
        last=goal; last_t=t
    for (t,x,y),(u,v,w) in zip(result,result[1:]):
        if u<=t or u-t<round(min_gap*1000)-2 or math.dist((x,y),(v,w))>speed*(u-t)/1000+.015:
            raise ValueError('Unreachable note transition')
    if any(abs(x)>1.001 or abs(y)>1.001 or t<0 or t>=duration*1000 for t,x,y in result):
        raise ValueError('Out of bounds note')
    return result,rate,min_gap,speed

def objects(notes):
    return struct.pack('<II',12,len(notes))+b''.join(struct.pack('<IBff',t,1,x,y) for t,x,y in notes)+bytes(44)

def build(source,out):
    out.mkdir(parents=True,exist_ok=True)
    with zipfile.ZipFile(source) as z, tempfile.TemporaryDirectory() as tmp:
        songs=js_data(z,'soundtrack-data.js','window.ISMA_SONGS=')
        rhythm=js_data(z,'soundtrack-rhythm.js','window.ISMA_RHYTHM=')
        if len(songs)!=EXPECTED or len({s['id'] for s in songs})!=EXPECTED: raise ValueError('Expected 56 unique songs')
        root=Path(tmp); tracks=[]
        for song in songs:
            entry=next(p for p in z.namelist() if p.endswith('/'+song['file']))
            data=z.read(entry); src=root/(song['id']+'.opus');src.write_bytes(data)
            a=analyze(src,rhythm.get(song['id'],{}))
            tracks.append((a['complexity'],song,a,src))
            print('Analyzed',song['id'],song['title'],flush=True)
        tracks.sort(key=lambda v:(v[0],v[1]['id']))
        report=[]
        for level,(_,song,a,src) in enumerate(tracks,1):
            sid=song['id']; name='ismamint-'+sid
            tier=min(5,1+(level-1)*5//EXPECTED)
            difficulty=['Easy','Medium','Hard','Insane','Illogical'][tier-1]
            notes,rate,gap,speed=chart(a,level,int(hashlib.sha256(sid.encode()).hexdigest()[:12],16))
            audio=root/(sid+'.ogg')
            subprocess.run(['ffmpeg','-v','error','-y','-i',str(src),'-map','0:a:0','-c:a','libvorbis','-q:a','3',str(audio)],check=True)
            meta=dict(ID=name,Artist=song['artist'],ArtistLink='',ArtistPlatform='',Title=song['title'],Rating=0,
                      Mappers=['Mintya Soundtrack'],Difficulty=tier,DifficultyName=f'LV {level:02d} | {difficulty}',
                      Length=int(a['duration']*1000),HasAudio=True,HasCover=False,HasVideo=False,AudioExt='ogg')
            path=out/(name+'.phxm')
            with zipfile.ZipFile(path,'w',compression=zipfile.ZIP_STORED) as m:
                m.writestr('metadata.json',json.dumps(meta,ensure_ascii=False))
                m.writestr('objects.phxmo',objects(notes))
                m.write(audio,'audio.ogg')
            with zipfile.ZipFile(path) as m:
                assert m.testzip() is None
                assert struct.unpack_from('<II',m.read('objects.phxmo'))==(12,len(notes))
                assert m.read('audio.ogg')[:4]==b'OggS'
            report.append(dict(level=level,id=sid,title=song['title'],artist=song['artist'],difficulty=difficulty,bpm=round(a['bpm'],2),
                               duration=round(a['duration'],3),notes=len(notes),notesPerSecond=round(len(notes)/a['duration'],3),
                               minGapMs=round(gap*1000),maxMovementSpeed=round(speed,3)))
            print(f"Level {level:02}: {sid} {len(notes)} notes",flush=True)
        (out/'campaign.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
        with zipfile.ZipFile(out.parent/'Ismamint-Mintya-56.zip','w',compression=zipfile.ZIP_STORED) as pack:
            for path in sorted(out.glob('*.phxm')): pack.write(path,path.name)
            pack.write(out/'campaign.json','campaign.json')
        print('Validated',len(report),'maps')

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('source',type=Path);p.add_argument('output',type=Path)
    args=p.parse_args();build(args.source,args.output)
