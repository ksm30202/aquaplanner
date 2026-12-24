from PIL import Image
S='/tmp/claude-0/-home-user-aquaplanner/707a3363-6f66-505b-88e5-6ccceb36aa0a/scratchpad/aud11/'
i=Image.open(S+'shot404.png').convert('RGB'); k=2560/2184
i.crop((int(186*k),int(292*k),int(1096*k),int(1232*k))).resize((900,930),Image.LANCZOS).save('/home/user/aquaplanner/img/real/sim-size-30cube-ember.jpg',quality=84,optimize=True,progressive=True)
