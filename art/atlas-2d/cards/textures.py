"""Pattern tiles: carved boards, songket lattice, clock face, roof tiles. Invented motifs, to be reviewed by someone from Ranah Minang."""
import cairocffi as C, math, numpy as np, random, os
def H(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
def surf(w,h,bg): s=C.ImageSurface(C.FORMAT_ARGB32,w,h); c=C.Context(s); c.set_source_rgb(*H(bg)); c.paint(); return s,c
def spiral(c,x,y,r,a0,dirn,col,lw,turns=1.35):
    c.set_source_rgb(*H(col)); c.set_line_width(lw); c.set_line_cap(C.LINE_CAP_ROUND); c.new_path()
    for i in range(61):
        t=i/60; a=a0+dirn*turns*math.tau*t; q=r*(1-t*.86); (c.move_to if i==0 else c.line_to)(x+q*math.cos(a),y+q*math.sin(a))
    c.stroke()
def leaf(c,x,y,a,l,col):
    c.save(); c.translate(x,y); c.rotate(a); c.move_to(0,0); c.curve_to(l*.3,-l*.34,l*.75,-l*.26,l,0); c.curve_to(l*.75,l*.26,l*.3,l*.34,0,0); c.set_source_rgb(*H(col)); c.fill(); c.restore()
def carved(path,bg='#A5281F',g='#E9B44C',lf='#2E7D4F',w=512,h=256):
    s,c=surf(w,h,bg)
    for k in range(-1,3):
        x=k*w/2; up=1 if k%2==0 else -1; cy=h/2
        c.set_source_rgb(*H(g)); c.set_line_width(13); c.move_to(x,cy); c.curve_to(x+w*.12,cy-up*h*.42,x+w*.36,cy-up*h*.42,x+w/2,cy); c.stroke()
        spiral(c,x+w*.25,cy+up*h*.12,h*.20,-math.pi/2*up,up,g,11); leaf(c,x+w*.10,cy-up*h*.20,-up*1.9,54,lf); leaf(c,x+w*.40,cy-up*h*.20,-up*1.2,54,lf); leaf(c,x+w*.02,cy+up*h*.10,up*.9,58,lf); leaf(c,x+w*.44,cy+up*h*.16,up*2.0,50,lf)
        for q in (.25,): c.arc(x+w*q,cy+up*h*.12,9,0,math.tau); c.set_source_rgb(*H('#FFF1CF')); c.fill()
    for y in (0,h-20): c.set_source_rgb(*H('#3A1A16')); c.rectangle(0,y,w,20); c.fill()
    for y in (10,h-10):
        for i in range(17): c.arc(i*w/16,y,4.2,0,math.tau); c.set_source_rgb(*H(g)); c.fill()
    s.write_to_png(path)
def panel(path,bg='#8E2119',g='#E9B44C',lf='#2F7F52',w=256,h=320):
    s,c=surf(w,h,'#4B1E18'); c.set_source_rgb(*H(bg)); c.rectangle(12,12,w-24,h-24); c.fill(); c.set_source_rgb(*H(g)); c.set_line_width(5); c.rectangle(20,20,w-40,h-40); c.stroke()
    for sx in (-1,1):
        for sy in (-1,1):
            x,y=w/2+sx*46,h/2+sy*66; spiral(c,x,y,38,0 if sx>0 else math.pi,-sx*sy,g,8); leaf(c,x,y+sy*40,sy*1.2 if sx>0 else sy*1.9,46,lf)
    c.set_source_rgb(*H('#FFE3A0')); 
    for i in range(8): a=i*math.tau/8; leaf(c,w/2+8*math.cos(a),h/2+8*math.sin(a),a,34,'#F3C96A' if i%2 else '#E2574A')
    c.arc(w/2,h/2,9,0,math.tau); c.set_source_rgb(*H('#FFF6DC')); c.fill(); s.write_to_png(path)
def clock(path,n=1024):
    s=C.ImageSurface(C.FORMAT_ARGB32,n,n); c=C.Context(s); m=n/2; c.set_source_rgb(*H('#FBFAF4')); c.paint()
    c.arc(m,m,m*.985,0,math.tau); c.set_source_rgb(*H('#C99B3F')); c.fill(); c.arc(m,m,m*.90,0,math.tau); c.set_source_rgb(*H('#FBFAF3')); c.fill(); c.arc(m,m,m*.88,0,math.tau); c.set_source_rgb(*H('#2B2F36')); c.set_line_width(n*.006); c.stroke()
    R=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']
    c.select_font_face('DejaVu Serif',C.FONT_SLANT_NORMAL,C.FONT_WEIGHT_BOLD); c.set_font_size(n*.105)
    for i,t in enumerate(R):
        a=i*math.tau/12; c.save(); c.translate(m+math.sin(a)*m*.70,m-math.cos(a)*m*.70); c.rotate(a if 3>=i or i>=9 else a+math.pi) if False else c.rotate(a); e=c.text_extents(t); c.move_to(-e[2]/2-e[0],-e[3]/2-e[1]); c.set_source_rgb(*H('#20242B')); c.show_text(t); c.restore()
    for i in range(60):
        a=i*math.tau/60; q=.845 if i%5 else .83; c.move_to(m+math.sin(a)*m*q,m-math.cos(a)*m*q); c.line_to(m+math.sin(a)*m*.875,m-math.cos(a)*m*.875); c.set_line_width(n*(.004 if i%5 else .011)); c.set_source_rgb(*H('#20242B')); c.stroke()
    for a,l,w in ((math.tau*(10/12+9/720),.42,.030),(math.tau*9/60,.66,.020)):
        c.save(); c.translate(m,m); c.rotate(a); c.move_to(-n*w*.5,n*.05); c.line_to(-n*w*.35,-m*l*.8); c.line_to(0,-m*l); c.line_to(n*w*.35,-m*l*.8); c.line_to(n*w*.5,n*.05); c.close_path(); c.set_source_rgb(*H('#181B20')); c.fill(); c.restore()
    c.arc(m,m,n*.022,0,math.tau); c.fill(); s.write_to_png(path)
def songket(path,w=768,h=512):
    """Rows of triangles over deep red, like the cloth-like skin of the mosque."""
    s,c=surf(w,h,'#A8402F'); cols=['#F7F1E4','#F0B64A','#F7F1E4','#D9703E']; ry=h/4; rx=w/6
    for r in range(4):
        c.set_source_rgb(*H('#8C2F25' if r%2 else '#A8402F')); c.rectangle(0,r*ry,w,ry); c.fill()
        for k in range(-1,7):
            x=k*rx+(rx/2 if r%2 else 0); y=(r+1)*ry-8
            for q,cc in ((1.,cols[r]),(.62,'#8C2F25'),(.36,cols[(r+1)%4])): c.move_to(x+rx*(.5-.44*q),y-ry*.06*(1-q)*4); c.line_to(x+rx*(.5+.44*q),y-ry*.06*(1-q)*4); c.line_to(x+rx*.5,y-ry*(.08+.74*q)); c.close_path(); c.set_source_rgb(*H(cc)); c.fill()
        c.set_source_rgb(*H('#F2E6CE')); c.rectangle(0,r*ry,w,5); c.fill()
    s.write_to_png(path)
def tiles(path,base='#C4553A',w=512,h=512,nx=16,ny=16,seed=1):
    s,c=surf(w,h,'#5A2A20'); r=random.Random(seed); b=np.array(H(base))
    for j in range(ny):
        for i in range(-1,nx+1):
            x=(i+.5*(j%2))*w/nx; y=j*h/ny; q=b*r.uniform(.80,1.16); g=C.LinearGradient(0,y,0,y+h/ny); g.add_color_stop_rgb(0,*np.clip(q*.72,0,1)); g.add_color_stop_rgb(.55,*np.clip(q,0,1)); g.add_color_stop_rgb(1,*np.clip(q*1.16,0,1)); c.set_source(g); c.rectangle(x+1.5,y,w/nx-3,h/ny-3); c.fill()
    s.write_to_png(path)
if __name__=='__main__':
    carved('tex/carved.png'); carved('tex/carved2.png','#23563F','#F0C15A','#C23B2C'); panel('tex/panel.png'); panel('tex/panel2.png','#1F5A43','#EDBD55','#C9402F'); clock('tex/clock.png'); songket('tex/songket.png'); tiles('tex/tile.png'); tiles('tex/tile2.png','#9A4A36',seed=4); tiles('tex/zinc.png','#8FA0AC',seed=5,nx=24,ny=5)
