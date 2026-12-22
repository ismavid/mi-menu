import fitz, os
os.makedirs('app/iconos', exist_ok=True)
svg='''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><rect width="512" height="512" fill="#1D4C3C"/><path d="M112 262H400C400 342 336 398 256 398S112 342 112 262Z" fill="#F1F4EF"/><path d="M256 246C196 220 186 160 204 114C254 134 276 184 256 246Z" fill="#A9C2B6"/><path d="M268 246C272 196 306 164 352 162C356 210 324 244 268 246Z" fill="#CBD6CC"/></svg>'''
d=fitz.open(stream=svg.encode(), filetype='svg')
for n in (180,192,512): d[0].get_pixmap(matrix=fitz.Matrix(n/d[0].rect.width,n/d[0].rect.height)).save(f'app/iconos/icono-{n}.png')
