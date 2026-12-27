// The order in which the cases come to the desk.
import coat from './coat.js';
import parking from './parking.js';
import kitchen from './kitchen.js';
import television from './television.js';
import web from './web.js';
import tables from './tables.js';
import nose from './nose.js';
import courts from './courts.js';
import dog from './dog.js';
import jaw from './jaw.js';
import tree from './tree.js';
import door from './door.js';
import candor from './candor.js';
import tax from './tax.js';
import third from './third.js';
import { BACK } from '../visits.js';
export default [coat, parking, kitchen, television, web, tables, nose, courts, dog, jaw, tree, door, candor, tax, third].map((c) => (BACK[c.id] ? { ...c, back: BACK[c.id] } : c));
