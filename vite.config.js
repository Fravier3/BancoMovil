import {defineConfig} from 'vite';
import {readFileSync} from 'node:fs';
const {version}=JSON.parse(readFileSync(new URL('./package.json',import.meta.url),'utf8'));
export default defineConfig({base:'./',define:{__BANCO_VERSION__:JSON.stringify(version)},build:{target:'es2020',sourcemap:false}});
