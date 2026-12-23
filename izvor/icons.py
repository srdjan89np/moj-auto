import cairosvg,pathlib
car='<g transform="translate(54 55) scale({s}) translate(-54 -54)"><path d="M37 34h34c3 0 5 2 6 4l6 14c4 2 6 5 6 9v13H19V61c0-4 2-7 6-9l6-14c1-2 3-4 6-4z" fill="#151A22"/><path d="M39 40h30l5 12H34z" fill="#C9D1DC"/><rect x="24" y="58" width="15" height="7" rx="3.500" fill="#FFF3D6"/><rect x="69" y="58" width="15" height="7" rx="3.500" fill="#FFF3D6"/><rect x="45" y="60" width="18" height="4" rx="2" fill="#4C586B"/><rect x="22" y="72" width="14" height="11" rx="3" fill="#151A22"/><rect x="72" y="72" width="14" height="11" rx="3" fill="#151A22"/></g>'
R=pathlib.Path(__file__).parent/'android/res'
for d,k in(('mdpi',1),('hdpi',1.5),('xhdpi',2),('xxhdpi',3),('xxxhdpi',4)):
    p=R/f'mipmap-{d}';p.mkdir(exist_ok=True)
    cairosvg.svg2png(('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108">'+car.format(s=.7)+'</svg>').encode(),write_to=str(p/'ic_fg.png'),output_width=int(108*k),output_height=int(108*k))
    cairosvg.svg2png(('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108"><rect x="6" y="6" width="96" height="96" rx="24" fill="#FF7A1A"/>'+car.format(s=.95)+'</svg>').encode(),write_to=str(p/'ic.png'),output_width=int(48*k),output_height=int(48*k))
