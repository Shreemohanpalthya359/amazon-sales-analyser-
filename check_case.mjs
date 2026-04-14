import fs from 'fs';
import path from 'path';

function checkDir(dir) {
    fs.readdirSync(dir).forEach(file => {
        let fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            checkDir(fullPath);
        } else if (fullPath.endsWith('.jsx') || fullPath.endsWith('.js')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let importMatches = content.match(/from ['"](.*?)['"]/g);
            if (importMatches) {
                importMatches.forEach(imp => {
                    let impPath = imp.match(/from ['"](.*?)['"]/)[1];
                    if (impPath.startsWith('.')) {
                        let resPath = path.resolve(dir, impPath);
                        if (fs.existsSync(resPath) || fs.existsSync(resPath + '.js') || fs.existsSync(resPath + '.jsx')) {
                            // Check exact case
                            let ext = fs.existsSync(resPath) ? '' : fs.existsSync(resPath + '.js') ? '.js' : '.jsx';
                            let realPath = fs.realpathSync(resPath + ext);
                            if (realPath !== (resPath + ext)) {
                                console.log("MISMATCH IN " + fullPath + ": " + impPath + " -> Expected: " + realPath);
                            }
                        }
                    }
                });
            }
        }
    });
}
checkDir('./frontend/src');
