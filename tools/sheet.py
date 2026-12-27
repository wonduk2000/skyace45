from PIL import Image
import sys
cols=int(sys.argv[2]);c=int(sys.argv[3]);f=sys.argv[4:]
W=Image.new('RGB',(cols*c,-(-len(f)//cols)*c),(60,100,130))
for i,n in enumerate(f):
    m=Image.open(n).convert('RGBA');m.thumbnail((c,c),1);W.paste(m,(i%cols*c+(c-m.width)//2,i//cols*c+(c-m.height)//2),m)
W.save(sys.argv[1],quality=86)
