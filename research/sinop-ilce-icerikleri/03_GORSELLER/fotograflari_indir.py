#!/usr/bin/env python3
"""Wikimedia Commons'dan metaveriyi doğrulayarak görsel indirme.
İnternet bağlantılı geliştirme ortamında çalıştırın; lisansı ve açıklamayı gözden geçirin.
Çalıştırma: python3 03_GORSELLER/fotograflari_indir.py
"""
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen
import json, re, time
root=Path(__file__).resolve().parent.parent
manifest=json.loads((root/'04_YAPISAL_VERI/gorsel_manifest.json').read_text(encoding='utf-8'))
out=Path(__file__).resolve().parent/'INDIRILEN_FOTOGRAFLAR'
out.mkdir(exist_ok=True)
for a in manifest:
 try:
  params=urlencode({'action':'query','titles':'File:'+a['commons_file'],'prop':'imageinfo','iiprop':'url|extmetadata','iiurlwidth':1600,'format':'json'})
  req=Request('https://commons.wikimedia.org/w/api.php?'+params,headers={'User-Agent':'SinopSinerjiDistrictContent/1.0 (educational media curation)'})
  data=json.loads(urlopen(req,timeout=30).read().decode())
  page=next(iter(data['query']['pages'].values()))
  info=page['imageinfo'][0]
  meta=info.get('extmetadata',{})
  lic=meta.get('LicenseShortName',{}).get('value','')
  author=meta.get('Artist',{}).get('value','')
  # No download if unclear/no supported Creative Commons or public domain
  if not (lic.lower().startswith('cc') or 'public domain' in lic.lower()):
   print('SKIP: Review licence',a['id'],lic);continue
  url=info.get('thumburl',info['url'])
  suffix=Path(a['commons_file']).suffix.lower() or '.jpg'
  tgt=out/(a['id']+suffix)
  req2=Request(url,headers={'User-Agent':'SinopSinerjiDistrictContent/1.0'})
  blob=urlopen(req2,timeout=45).read()
  if len(blob)>25000000: print('SKIP TOO LARGE',a['id']);continue
  tgt.write_bytes(blob)
  (out/(a['id']+'.source.json')).write_text(json.dumps({'id':a['id'],'commons_page':a['source_page'],'file':a['commons_file'],'license':lic,'author_html':author,'download_url':url,'source_url':a['source_page']},ensure_ascii=False,indent=2),encoding='utf-8')
  print('OK',a['id'],len(blob),'bytes',lic)
 except Exception as e:print('ERROR',a['id'],str(e)[:180])
 time.sleep(.5)
print('Fotoğraflar incelenip kaynak ve CC atıfları hazırlanmadıkça doğrudan yayına almayın.')
