import numpy as np
SR=44100
def yin(x,lo,hi):
    x=x-x.mean(); n=8192; x=x[:n*2]; 
    if len(x)<n*2: x=np.pad(x,(0,n*2-len(x)))
    a=x[:n]; T=np.arange(int(SR/hi),int(SR/lo)+2); e0=(a**2).sum(); cs=np.concatenate([[0],np.cumsum(x**2)]); F=np.fft.irfft(np.conj(np.fft.rfft(a,4*n))*np.fft.rfft(x,4*n))
    d=e0+cs[T+n]-cs[T]-2*F[T]; d=d/(e0+cs[T+n]-cs[T]+1e-12); k=np.argmin(d)
    if 0<k<len(d)-1: 
        y0,y1,y2=d[k-1:k+2]; o=(y0-y2)/(2*(y0-2*y1+y2)+1e-12)
    else: o=0
    return SR/(T[k]+o),d[k]
