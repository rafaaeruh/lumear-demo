"""Generate the two short original, selectable-text demo lessons."""
from pathlib import Path
folder=Path('src/missions/material');folder.mkdir(parents=True,exist_ok=True)
def create(name,title,pages):
 objects=[]
 def add(s):objects.append(s.encode('cp1252'));return len(objects)
 add('<< /Type /Catalog /Pages 2 0 R >>')
 add('<< /Type /Pages /Kids ['+' '.join(str(4+i*2)+' 0 R' for i in range(len(pages)))+f'] /Count {len(pages)} >>')
 add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>')
 for i,(subtitle,lines) in enumerate(pages):
  add(f'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 480 540] /Resources << /Font << /F 3 0 R >> >> /Contents {5+i*2} 0 R >>')
  def line(x,y,size,text):
   return f'BT /F {size} Tf {x} {y} Td ('+text.replace('(','\\(').replace(')','\\)')+') Tj ET\n'
  stream='0.97 0.95 0.90 rg 0 0 480 540 re f 0.24 0.19 0.33 rg\n'+line(36,480,12,'L U M E A R   /   Caderno da floresta')+line(36,428,23,title)+line(36,390,16,subtitle)
  for j,t in enumerate(lines):stream+=line(36,340-j*26,12,t)
  stream+=line(36,40,10,f'Material de demonstração   |   {i+1} / {len(pages)}')
  add(f'<< /Length {len(stream.encode("cp1252"))} >>\nstream\n'+stream+'endstream')
 data=bytearray(b'%PDF-1.4\n');offsets=[]
 for i,o in enumerate(objects,1):
  offsets.append(len(data));data.extend(f'{i} 0 obj\n'.encode()+o+b'\nendobj\n')
 start=len(data);data.extend(f'xref\n0 {len(objects)+1}\n0000000000 65535 f \n'.encode())
 for n in offsets:data.extend(f'{n:010d} 00000 n \n'.encode())
 data.extend(f'trailer\n<< /Size {len(objects)+1} /Root 1 0 R >>\nstartxref\n{start}\n%%EOF'.encode());(folder/(name+'.pdf')).write_bytes(data)
create('componentes','Hardware e software',[('O que podemos tocar?',['Teclado, tela e caixas de som são componentes físicos.','Chamamos essas peças de hardware.','O teclado recebe o que digitamos. A tela mostra a resposta.']),('Instruções em ação',['Programas são software: eles dizem ao hardware o que fazer.','Um navegador abre páginas. Um editor organiza um texto.','Para escrever, usamos o teclado junto com um editor.','Pense em outro exemplo de peça e programa trabalhando juntos.'])])
create('arquivos','Arquivos e caminhos',[('Um nome para cada registro',['Uma extensão ajuda a reconhecer o tipo de arquivo.','Um retrato.png pode guardar uma imagem.','Um roteiro.pdf pode guardar um documento.']),('Onde encontrar depois?',['Pastas reúnem arquivos que têm algo em comum.','Uma pasta de imagens pode guardar retratos da floresta.','Escolha nomes que lembrem o assunto e a finalidade.'])])
