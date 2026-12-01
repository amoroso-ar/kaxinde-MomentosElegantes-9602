import os, json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
base=os.getenv('APP_URL','http://localhost:4200')
widths=[320,360,375,390,430,600,768,820,1024,1280,1440,1920]
roots=['/','/servicos','/galeria','/sobre','/orcamento','/contactos','/admin/login','/admin','/admin/pedidos','/admin/calendario','/admin/servicos','/admin/galeria','/admin/definicoes','/sem-pagina']
headings=['ganham alma|atmosfera cinematográfica','Seis categorias','Galeria de Cenografias','Arquitectura efémera','Solicitar Orçamento','Contactos & Atelier','Iniciar Sessão','Visão Geral','Gestão de Pedidos','Calendário de Eventos','Gestão de Serviços','Gestão de Galeria','Definições da Empresa','não foi encontrada']
import re
out=Path(os.getenv('QA_OUTPUT','/home/user/elegant-moments-qa'));out.mkdir(exist_ok=True)
errors=[]
with sync_playwright() as p:
  launchargs=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']
  browser=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=launchargs)
  context=browser.new_context(viewport={'width':1280,'height':900})
  page=context.new_page(); page.on('pageerror',lambda error: errors.append(str(error)))
  matrix=[]
  for width in widths:
    page.set_viewport_size({'width':width,'height':900 if width>=768 else 844})
    for path,header in zip(roots,headings):
      response=page.goto(base+path,wait_until='domcontentloaded'); assert response and response.ok
      expect(page.get_by_role('heading',level=1)).to_contain_text(re.compile(header,re.I))
      overflow=page.evaluate('document.documentElement.scrollWidth - innerWidth'); assert overflow<=1,(width,path,overflow)
      admin=path.startswith('/admin'); login=path=='/admin/login'; mobile=width<1024
      nav=page.locator('.admin-bottom' if admin else '.bottom-nav')
      if not login:
        if mobile:
          expect(nav).to_be_visible(); assert abs(nav.bounding_box()['y']+nav.bounding_box()['height']-page.viewport_size['height'])<=1,(width,path)
          assert nav.evaluate('(el)=>Math.min(...Array.from(el.querySelectorAll("a,button"),b=>b.getBoundingClientRect().height))')>=44
          assert nav.evaluate('''(el) => Array.from(el.querySelectorAll("a,button")).every(b => {
            const r = b.getBoundingClientRect();
            return [0.2,0.5,0.8].every(x => [0.25,0.5,0.75].every(y => b.contains(document.elementFromPoint(r.x+r.width*x,r.y+r.height*y))));
          })'''), (width,path,'bottom navigation obscured')
          assert page.locator('.admin-shell' if admin else '.public-shell').evaluate('(el)=>parseFloat(getComputedStyle(el).paddingBottom)')>=64
        else:
          expect(nav).to_be_hidden();expect(page.locator('.admin-side' if admin else '.desktop-nav')).to_be_visible()
      else:
        expect(nav).to_have_count(0)
      if path=='/' and mobile:
        expect(nav.get_by_role('link')).to_have_count(5); expect(nav.get_by_role('link',name='Início')).to_have_attribute('aria-current','page')
        nav.get_by_role('link',name='Contactos').click();expect(page.get_by_role('heading',level=1)).to_contain_text('Contactos & Atelier')
        page.add_style_tag(content=':root { --safe: 34px; }');assert nav.evaluate('(el)=>parseFloat(getComputedStyle(el).paddingBottom)')==34
        assert page.locator('.public-shell').evaluate('(el)=>parseFloat(getComputedStyle(el).paddingBottom)')>=108
      if path=='/galeria':
        page.get_by_role('button',name='Noivados',exact=True).click();expect(page.locator('.gallery-tile')).to_have_count(1)
        trigger=page.locator('.gallery-tile').first; trigger.click(); expect(page.get_by_role('dialog')).to_be_visible(); page.keyboard.press('Escape');expect(page.get_by_role('dialog')).to_be_hidden();expect(trigger).to_be_focused()
      if path=='/orcamento':
        page.get_by_role('button',name='Simular Pedido').click(); expect(page.get_by_role('alert')).to_contain_text('Reveja'); expect(page.get_by_label('Nome completo')).to_be_focused()
      if path=='/admin' and mobile:
        nav.get_by_role('button',name='Mais opções administrativas').click();expect(page.get_by_role('dialog')).to_be_visible();expect(page.get_by_role('dialog').get_by_role('link',name='Galeria')).to_be_visible();page.keyboard.press('Escape')
      if width in (390,820,1440) and path in ('/','/galeria','/orcamento','/admin','/admin/calendario'):
        page.goto(base+path,wait_until='domcontentloaded'); expect(page.get_by_role('heading',level=1)).to_be_visible();page.evaluate('document.fonts.ready');page.screenshot(path=str(out/f'{width}-{path.strip("/").replace("/","-") or "inicio"}.jpg'),type='jpeg',quality=84)
      matrix.append((width,path))
  page.set_viewport_size({'width':1440,'height':900})
  page.goto(base+'/servicos'); page.get_by_role('link',name='Pedir Orçamento para Noivado').click();expect(page.get_by_label('Tipo de evento')).to_have_value('noivados')
  for label,value in [('Nome completo','Pessoa Demo'),('Telefone','923000001'),('Data pretendida','2099-05-10'),('Local do evento','Luanda Demo'),('Número aproximado de convidados','32')]:page.get_by_label(label).fill(value)
  page.get_by_role('button',name='Simular Pedido').click();expect(page.get_by_role('heading',name='Simulação concluída')).to_be_focused();page.get_by_role('button',name='Fazer novo pedido').click();expect(page.get_by_label('Nome completo')).to_be_empty()
  page.goto(base+'/galeria');t=page.locator('.gallery-tile').first;t.click();page.keyboard.press('ArrowRight');expect(page.get_by_role('dialog')).to_contain_text('Mesa Posta');page.keyboard.press('Escape');expect(t).to_be_focused()
  page.goto(base+'/admin/login'); page.get_by_label('E-mail profissional').fill('demo@example.invalid');page.get_by_label('Palavra-passe',exact=True).fill('ficticio');page.get_by_role('button',name='Mostrar palavra-passe').click();expect(page.get_by_label('Palavra-passe',exact=True)).to_have_attribute('type','text');page.get_by_role('button',name='Entrar no Painel Administrativo').click();expect(page.get_by_role('heading',level=1)).to_contain_text('Visão Geral')
  page.get_by_role('link',name='Gerir Pedidos').click();page.get_by_role('button',name='Confirmar',exact=True).click();expect(page.get_by_role('status')).to_contain_text('Confirmado');page.get_by_label('Filtrar por estado').select_option('Arquivado');expect(page.get_by_text('Nenhum pedido corresponde ao filtro.')).to_be_visible()
  page.goto(base+'/admin/calendario');page.get_by_role('button',name='Semanal').click();expect(page.locator('.calendar-day')).to_have_count(7);page.get_by_role('button',name='Próxima semana').click();page.get_by_role('button',name=re.compile('Chá de Bebé Família Neto')).click();expect(page.locator('.calendar-agenda')).to_contain_text('Chá de Bebé Família Neto')
  page.goto(base+'/admin/servicos');page.get_by_role('button',name='Novo Serviço').click();page.get_by_label('Título do Serviço').fill('Estudo Demo');page.get_by_label('Descrição Editorial').fill('Descrição temporária do estúdio');page.get_by_role('button',name='Guardar Alterações (Demo)').click();expect(page.get_by_role('status')).to_contain_text('sessão');expect(page.get_by_role('button',name=re.compile('Estudo Demo'))).to_be_visible()
  page.goto(base+'/admin/galeria');page.get_by_role('button',name='Adicionar Imagem').click();page.get_by_label('Título do Projecto').fill('Projecto QA');page.get_by_role('button',name='Guardar (Demo)').click();expect(page.get_by_role('status')).to_contain_text('Escolha uma imagem');page.get_by_label('Imagem local').set_input_files('/home/user/elegant-moments/packages/web/public/icons/em-192.png');page.get_by_role('button',name='Guardar (Demo)').click();expect(page.get_by_role('status')).to_contain_text('Não foi enviada');page.get_by_role('button',name='Remover').click();expect(page.get_by_role('status')).to_contain_text('removida')
  page.goto(base+'/admin/definicoes');page.get_by_label('Nome da Marca').fill('Elegant Moments QA');page.get_by_role('button',name='Guardar Definições (Demo)').click();expect(page.get_by_role('status')).to_contain_text('memória');expect(page.locator('.admin-side .brand')).to_contain_text('Elegant Moments QA');page.reload();expect(page.locator('.admin-side .brand')).not_to_contain_text('QA')
  page.goto(base+'/');page.get_by_role('button',name='Visualizar composição em 3D').click();expect(page.locator('.scene-host canvas:visible')).to_be_visible(timeout=15000);expect(page.get_by_text('Rodar composição')).to_be_visible(timeout=15000)
  expect(page.locator('.scene-host canvas:visible')).to_have_count(1);page.screenshot(path=str(out/'1440-inicio-webgl.jpg'),type='jpeg',quality=86)
  before=page.locator('.scene-host canvas:visible').screenshot();page.get_by_role('slider',name='Rodar composição').focus();page.keyboard.press('End');after=page.locator('.scene-host canvas:visible').screenshot();assert before!=after,'Canvas did not visibly change'
  off=browser.new_context(viewport={'width':390,'height':844}); off.add_init_script("const orig=HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext=function(type,...args){return /^webgl/.test(type)?null:orig.call(this,type,...args)};"); pg=off.new_page();pg.goto(base+'/');pg.get_by_role('button',name='Visualizar composição em 3D').click();expect(pg.get_by_text('WebGL indisponível.')).to_be_visible(timeout=15000);expect(pg.locator('.mobile-study img')).to_be_visible();off.close()
  assert not errors,errors
  browser.close(); (out/'matrix.json').write_text(json.dumps(matrix,ensure_ascii=False,indent=2));print(f'PASS: {len(matrix)} verificações rota × largura, galeria / formulário / menu nas 12 larguras, fluxos administrativos e WebGL / fallback.')
