# 公開のたびに実行: 版番号を新しくし、index.html の APP_VER と version.json をそろえる
import re,json,time,os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
v=time.strftime('%Y%m%d%H%M%S')
h=open('index.html',encoding='utf-8').read()
h=re.sub(r"window\.APP_VER='[^']*'",f"window.APP_VER='{v}'",h)
h=re.sub(r'update\.js\?v=[0-9]+',f'update.js?v={v}',h)
open('index.html','w',encoding='utf-8').write(h)
json.dump({'v':v},open('version.json','w'))
print(v)
