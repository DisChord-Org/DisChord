import './lib/consoleRuntime.js';
import { saludo } from 'paquete';
import * as _uno from '@ambito/util';
const uno = _uno.default || _uno;
import { de } from './otro.js';
import { version } from 'algo.js';
import { extra } from 'paquete/extra.js';
console.log(saludo, uno, de, version, extra);
