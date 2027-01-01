# chiều sâu ảnh bằng Depth Anything V2 small
import cv2,numpy as np,onnxruntime as ort,glob,os,sys
k,n=int(sys.argv[1]),int(sys.argv[2]);o=ort.SessionOptions();o.intra_op_num_threads=2
s=ort.InferenceSession('pdf/da.onnx',o,providers=['CPUExecutionProvider']);os.makedirs('pdf/ds',exist_ok=True)
bo=set('12 541 548 555 594 601 513 514 522 529 562 571 578 579 580 608 615 622 629 637 644 651 652 665 666 667 668 684 691 711 720 727 485 492 499 692 693 702'.split())
f=[x for x in sorted(glob.glob('pdf/im/*')) if x.split('_')[-1].split('.')[0] not in bo-{'12','485','492','499','692','693'}]
for x in f[k::n]:
    im=cv2.cvtColor(cv2.imread(x),cv2.COLOR_BGR2RGB);h,w=im.shape[:2];q=560/max(h,w);W,H=[max(14,round(v*q/14)*14) for v in(w,h)]
    t=(cv2.resize(im,(W,H),interpolation=3)/255-[.485,.456,.406])/[.229,.224,.225]
    d=s.run(None,{s.get_inputs()[0].name:t.transpose(2,0,1)[None].astype('f')})[0][0]
    a,b=np.percentile(d,[.5,99.5]);d=np.clip((d-a)/(b-a),0,1)**.8;cv2.imwrite('pdf/ds/'+os.path.basename(x).rsplit('.',1)[0]+'.png',(d*255).astype('u1'))
print(len(f))
