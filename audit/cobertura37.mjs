import {medir} from './pasos37.mjs'
import {circulacion35} from '../trafico35.mjs'
import {city,json,suelo} from './escena29.mjs'
import {validar} from '../rutas32.mjs'
import {escalinata} from '../portales36.mjs'
const red=validar(city.redPeatonal(),json('pasos32.json'))
escalinata(red,suelo)
const c=circulacion35(null,60,[],suelo,red)
medir(c.parking.plazas)
