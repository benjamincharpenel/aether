"""Does each half-plane around the forward direction meet the edge of the shadow once?

It must, for a search by halves to mean anything. Three observers, 7 spins, 13 distances from 1.01 horizon radii,
4 heights, 24 half-planes, 721 directions each. Answer: always for the principal observer and the ZAMO, not for
an observer at rest next to the static limit, whose backward direction can lie inside the shadow.
Writes results/halfplanes.json.
"""
import json
from pathlib import Path

import numpy as np

OUT = {}


def fate(lam,eta,a,w0,dw):
    A=a*a-lam**2-eta; B=3*((lam-a)**2+eta); C=-2*a*a*eta
    disc=B*B-4*A*C; ws=np.where((A<0)&(disc>0),2*(-A)/(B+np.sqrt(np.maximum(disc,0))),np.inf)
    wh=1/(1+np.sqrt(1-a*a)); W=lambda w:1+w*w*(A+w*(2*B/3-a*a*eta*w))
    bar=(ws<wh)&(W(np.where(np.isfinite(ws),ws,0))<0)
    return np.where(bar,np.where(w0<ws,0,1),np.where(dw>0,1,0))
def photon(r,th,a,beta,right,up,fwd):
    c,s=np.cos(th),np.sin(th); sg=r*r+a*a*c*c; D=r*r-2*r+a*a; AA=(r*r+a*a)**2-a*a*D*s*s; om=2*a*r/AA; g=1/np.sqrt(1-beta**2)
    pp=-right; e=g*(1+beta*pp); al=np.sqrt(AA/sg)*g*(pp+beta); E=np.sqrt(sg*D/AA)*e+om*s*al; v=al/E; vt=np.sqrt(sg)*up/E
    return s*v,vt**2+c*c*(v**2-a*a),1/r,np.sqrt(sg*D)*fwd/E/r**2,E
def scan(frame):
    bad={}; n=0
    op=np.linspace(0,np.pi,721)
    for a in (-.998,-.9,-.5,0.,.5,.9,.998):
        rp=1+np.sqrt(1-a*a)
        for r in [rp*1.01,rp*1.1,rp*1.3,2.11,2.2,2.5,3,3.5,4,6,16,46,120]:
            for th in np.radians([1,30,60,90]):
                sg=r*r+(a*np.cos(th))**2; D=r*r-2*r+a*a; s=np.sin(th); AA=(r*r+a*a)**2-a*a*D*s*s
                if D<=0: continue
                if frame=='static':
                    if r<1.05*(1+np.sqrt(1-(a*np.cos(th))**2)): continue
                    b=-2*a*r/AA*s*AA/(sg*np.sqrt(D))
                else: b=0. if frame=='zamo' else a*s*np.sqrt(D)/(r*r+a*a)
                for ang in np.linspace(0,2*np.pi,24,endpoint=False):
                    l,e,w,dw,E=photon(r,th,a,b,np.sin(op)*np.cos(ang),np.sin(op)*np.sin(ang),np.cos(op))
                    f=np.where(E>0,fate(l,e,a,w,dw),1); n+=1; t=np.abs(np.diff(f)).sum()
                    k=('forward escapes' if f[0]==0 else 'backward falls' if f[-1]==1 else 'several edges' if t!=1 else 'ok')
                    bad.setdefault(k,[]).append((a,round(r,3),round(np.degrees(th)),round(np.degrees(ang))))
    OUT[frame] = dict(half_planes=n, **{k: len(v) for k, v in bad.items()}, first_exceptions=[v[:3] for k, v in bad.items() if k != 'ok'])
for f in ('static','zamo','principal'): scan(f)
(Path(__file__).parent / 'results/halfplanes.json').write_text(json.dumps(OUT, indent=1))
print(json.dumps(OUT))
