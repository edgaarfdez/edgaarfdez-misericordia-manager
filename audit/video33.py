"""Grabación del lienzo y del HUD con los tiempos reales de presentación de Chrome."""
from pathlib import Path
import base64, subprocess, imageio_ffmpeg
class Grabacion:
    def __init__(self,p):
        self.frames=[]
        self.cdp=p.context.new_cdp_session(p)
        def recibir(msg):
            self.cdp.send('Page.screencastFrameAck',{'sessionId':msg['sessionId']})
            self.frames.append((msg['metadata']['timestamp'],msg['data']))
        self.cdp.on('Page.screencastFrame',recibir)
        self.cdp.send('Page.startScreencast',dict(format='jpeg',quality=84,maxWidth=960,maxHeight=600,everyNthFrame=1))
    def cerrar(self,path):
        self.cdp.send('Page.stopScreencast')
        self.cdp.detach()
        if not self.frames:return
        t=self.frames[0][0];n=0
        with subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-y','-f','mjpeg','-framerate','12','-i','pipe:0','-an','-vcodec','libx264','-preset','veryfast','-crf','27','-pix_fmt','yuv420p','-movflags','+faststart',str(path)],stdin=subprocess.PIPE) as proc:
            for i,(stamp,img) in enumerate(self.frames):
                end=self.frames[i+1][0] if i+1<len(self.frames) else stamp+1.4
                while n<round((end-t)*12):
                    proc.stdin.write(base64.b64decode(img));n+=1
            proc.stdin.close()
        assert proc.returncode==0
        print('GRABACION',len(self.frames),n/12,path.stat().st_size)
