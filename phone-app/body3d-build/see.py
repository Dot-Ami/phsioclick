# python3 see.py out.png scale a.png [b.png ...]: puts pictures under each other, smaller
import sys; from PIL import Image
import os; P=os.path.dirname(os.path.abspath(__file__))+'/../pics/'; out,k,*l=sys.argv[1:]; k=float(k); a=[Image.open(P+f).convert('RGB') for f in l]; a=[i.resize((int(i.width*k),int(i.height*k)),Image.LANCZOS) for i in a]
im=Image.new('RGB',(max(i.width for i in a),sum(i.height for i in a))); y=0
for i in a: im.paste(i,(0,y)); y+=i.height
im.save(P+out)
