const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src', 'pages');

const files = fs.readdirSync(srcDir).filter(f => f.endsWith('.tsx'));

for (const file of files) {
    const filePath = path.join(srcDir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Replace standard header pattern
    const pattern1 = /className="bg-white sticky top-0 z-30 flex items-center p-4 shadow-sm border-b border-gray-100"/g;
    const replacement1 = `className="bg-white sticky top-0 z-30 flex items-center p-4 pt-[calc(1rem+env(safe-area-inset-top))] shadow-sm border-b border-gray-100"`;
    
    const pattern2 = /className="bg-white sticky top-0 z-30 flex items-center justify-between p-4 shadow-sm border-b border-gray-100"/g;
    const replacement2 = `className="bg-white sticky top-0 z-30 flex items-center justify-between p-4 pt-[calc(1rem+env(safe-area-inset-top))] shadow-sm border-b border-gray-100"`;
    
    if (content.match(pattern1) || content.match(pattern2)) {
        content = content.replace(pattern1, replacement1);
        content = content.replace(pattern2, replacement2);
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated ${file}`);
    }
}
