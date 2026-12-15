import numpy as np
from PIL import Image
from skimage import measure
S=4
img=Image.open('logo.png').convert('L')
W,H=img.size
big=np.array(img.resize((W*S,H*S),Image.LANCZOS)).astype(float)
mask=(big<150).astype(float)
# crop bbox
ys,xs=np.nonzero(mask); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
pad=2*S
mask=np.pad(mask,1)
cs=measure.find_contours(mask,0.5)
SIG=float(__import__('sys').argv[2]) if len(__import__('sys').argv)>2 else 2.0
tol=float(__import__('sys').argv[1]) if len(__import__('sys').argv)>1 else 2.0
parts=[];n=0
ox,oy=x0-pad+1,y0-pad+1
def f(v): 
    v=round(v/S,1); return ('%g'%v)
for c in cs:
    if len(c)<20: continue
    from scipy.ndimage import gaussian_filter1d
    c=np.stack([gaussian_filter1d(c[:,0],SIG,mode='wrap'),gaussian_filter1d(c[:,1],SIG,mode='wrap')],1)
    p=measure.approximate_polygon(c,tol)
    pts=[(round((pt[1]-ox)/S,1)*S,round((pt[0]-oy)/S,1)*S) for pt in p[:-1]]
    n+=len(pts)
    d='M'+f(pts[0][0])+' '+f(pts[0][1])
    px,py=pts[0]
    for x,y in pts[1:]:
        dx,dy=(x-px),(y-py); d+='l'+f(dx)+(' ' if dy>=0 else '')+f(dy); px,py=x,y
    parts.append(d+'z')
vw=(x1-x0+2*pad)/S; vh=(y1-y0+2*pad)/S
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vw:g} {vh:g}"><path fill="#14573a" fill-rule="evenodd" d="{"".join(parts)}"/></svg>'
open('arodoo-logo.svg','w').write(svg)
print(len(cs),n,len(svg),vw,vh)
