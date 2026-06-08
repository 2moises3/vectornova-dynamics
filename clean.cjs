const fs = require('fs');
let c = fs.readFileSync('src/react/MissionSelectScreen.tsx', 'utf8');
c = c.replace(/\[@media\(max-height:850px\)\]:[^\s"']+/g, '');
c = c.replace(/h-\[225px\]/g, 'h-[250px]');
c = c.replace(/pb-12/g, 'pb-16');
c = c.replace(/<div className="w-full text-center py-4 text-slate-400 text-\[13px\] border-t border-slate-100 hidden \[@media\(min-height:1100px\)\]:flex items-center justify-center space-x-2">[\s\S]*?<\/div>/, '');
fs.writeFileSync('src/react/MissionSelectScreen.tsx', c);
