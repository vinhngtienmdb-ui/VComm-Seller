const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src', 'pages');

const files = fs.readdirSync(srcDir).filter(f => f.endsWith('.tsx'));

for (const file of files) {
    const filePath = path.join(srcDir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    
    const pattern1 = /<button onClick=\{\(\) => navigate\(-1\)\} className="mr-4 text-\[\#ee4d2d\]">/g;
    const replacement1 = `<button onClick={() => navigate(-1)} className="mr-4 text-[#ee4d2d] p-2 -ml-2 rounded-full hover:bg-gray-100 min-w-[44px] min-h-[44px] flex items-center justify-center">`;
    
    if (content.match(pattern1)) {
        content = content.replace(pattern1, replacement1);
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated targets in ${file}`);
    }
}
