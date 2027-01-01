# Khử nhiễu từng lớp sáng bằng Open Image Denoise đi kèm bpy: p360/<điểm>.exr -> p360/<điểm>.npz
import ctypes as C,numpy as np,OpenEXR,sys,glob,os,site
d=[p for p in sys.path if os.path.isdir(p+'/bpy/lib')][0]+'/bpy/lib/';C.CDLL(d+'libtbb.so.12',C.RTLD_GLOBAL);L=C.CDLL(d+'libOpenImageDenoise.so.2')
for f,r,a in(('NewDevice',C.c_void_p,[C.c_int]),('CommitDevice',None,[C.c_void_p]),('NewFilter',C.c_void_p,[C.c_void_p,C.c_char_p]),('SetSharedFilterImage',None,[C.c_void_p,C.c_char_p,C.c_void_p,C.c_int]+[C.c_size_t]*5),('SetFilterBool',None,[C.c_void_p,C.c_char_p,C.c_bool]),('CommitFilter',None,[C.c_void_p]),('ExecuteFilter',None,[C.c_void_p]),('GetDeviceError',C.c_int,[C.c_void_p,C.POINTER(C.c_char_p)]),('ReleaseFilter',None,[C.c_void_p])):
    g=getattr(L,'oidn'+f);g.restype=r;g.argtypes=a
D=L.oidnNewDevice(0);L.oidnCommitDevice(D)
def loc(mau,alb=None,nor=None,sach=False):
    h,w=mau.shape[:2];out=np.zeros((h,w,3),'f');F=L.oidnNewFilter(D,b'RT');ds=[(b'color',mau),(b'albedo',alb),(b'normal',nor),(b'output',out)]
    for n,a in ds:
        if a is not None: L.oidnSetSharedFilterImage(F,n,a.ctypes.data,3,w,h,0,0,0)
    L.oidnSetFilterBool(F,b'hdr',True);L.oidnSetFilterBool(F,b'cleanAux',sach);L.oidnCommitFilter(F);L.oidnExecuteFilter(F);e=C.c_char_p()
    if L.oidnGetDeviceError(D,C.byref(e)): raise RuntimeError(e.value)
    L.oidnReleaseFilter(F);return out
def doc(f):
    A={}
    for p in OpenEXR.File(f).parts:
        for k,v in p.channels.items(): A[k.split('.',1)[1]]=v.pixels
    return A
def chay(ten):
    A=doc(f'p360/{ten}.exr');n=96;Q=lambda a:np.ascontiguousarray(np.concatenate([a[:,-n:],a,a[:,:n]],1).astype('f'))  # nối hai mép cho liền vòng
    al=Q(A['Denoising Albedo']);no=Q(np.stack([A['Denoising Normal.'+c] for c in'XYZ'],-1));al1=loc(al);no1=loc(no)
    O={k:loc(Q(A['Combined_'+k]),al1,no1,True)[:,n:-n].astype('f2') for k in('troi','den','s1','s2','s3')}
    a3=np.repeat(np.clip(A['Combined'][...,3:4],0,1),3,-1);O['a']=np.clip(loc(Q(a3),al1,no1,True)[:,n:-n,0],0,1).astype('f2');O['z']=A['Depth.Z'].astype('f4');np.savez(f'p360/{ten}.npz',**O);print(ten,{k:round(float(v.astype('f').mean()),3) for k,v in O.items() if k!='z'})
if __name__=='__main__':
    for t in sys.argv[1:]: chay(t)
