// Mantener los originales del atlas y la cartografía para las auditorías históricas.
import original from './city.json' with {type:'json'}
import litoral from './costa368.json' with {type:'json'}
export default {...original,...litoral}
