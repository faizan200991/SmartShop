// Browser-only educational backend. Never use these roles or local data as real authorization.
type Row = Record<string, any>;
export type DemoRole = 'buyer' | 'seller' | 'admin';
export interface DemoUser { uid: string; email: string; displayName: string; photoURL: string | null }
type State = { users: Row[]; products: Row[]; orders: Row[]; reviews: Row[] };
const KEY = 'smartshop.demo.v1';
const SESSION = 'smartshop.demo.role.v1';
const fixed = '2026-01-01T12:00:00.000Z';
const roles: DemoRole[] = ['buyer', 'seller', 'admin'];
const ids = { buyer: 'demo-buyer', seller: 'demo-seller', admin: 'demo-admin' };
const labels = { buyer: 'Demo Customer', seller: 'Demo Merchant', admin: 'Demo Administrator' };
function image(label: string) {
  const safe = label.replace(/[^a-zA-Z0-9 -]/g, '');
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="480" rx="30" fill="#f1f5f9"/><rect x="180" y="100" width="280" height="200" rx="25" fill="#cbd5e1"/><path d="M220 150h200v110H220z" fill="#e2e8f0"/><text x="320" y="370" font-family="sans-serif" font-size="25" text-anchor="middle" fill="#334155">${safe}</text><text x="320" y="410" font-family="sans-serif" font-size="15" text-anchor="middle" fill="#64748b">Fictional product illustration</text></svg>`);
}
export const placeholderImage = image('SmartShop');
export function fixtures(): State {
  const users = roles.map(r => ({ id: ids[r], uid: ids[r], email: `${r}@example.invalid`, displayName: labels[r], avatarUrl: placeholderImage, isAdmin: r === 'admin', role: r === 'seller' ? 'seller' : 'buyer', createdAt: fixed }));
  const products = [ ['Wireless headphones',129,'Tech'], ['Mechanical keyboard',189,'Tech'], ['Canvas backpack',69,'Fashion'], ['Cotton T-shirt',39,'Fashion'], ['Desk lamp',59,'Home'], ['Ceramic mug',25,'Home'], ['Water bottle',35,'Lifestyle'], ['Travel organizer',45,'Lifestyle'], ['Hand cream',19,'Beauty'], ['Makeup brush set',49,'Beauty'] ].map(([name,price,category], i) => ({ id: `demo-product-${i+1}`, name, price, category, description: `Fictional ${name} for educational use.`, imageUrl: image(String(name)), sellerId: ids.seller, stock: 20, color: 'Neutral', createdAt: fixed }));
  const orders = ['Pending','Confirmed','Shipped','Delivered'].map((status, i) => ({ id: `demo-order-${i+1}`, userId: ids.buyer, customerName: labels.buyer, phone: 'DEMO', address: 'Fictional address', items: [{...products[i],quantity: 1}], sellerIds: [ids.seller], totalAmount: products[i].price, status, createdAt: fixed }));
  return {users,products,orders,reviews: []};
}
function readState(): State {
  try { const value = JSON.parse(localStorage.getItem(KEY) || 'null'); if (value && ['users','products','orders','reviews'].every(k=>Array.isArray(value[k]))) return value; } catch { /* reset malformed demo state */ }
  return fixtures();
}
let state = readState();
let role: DemoRole | null = null;
try { const saved = sessionStorage.getItem(SESSION) as DemoRole; if (roles.includes(saved)) role = saved; } catch { /* optional storage */ }
const dataListeners = new Set<() => void>();
const authListeners = new Set<(user: DemoUser | null) => void>();
function currentUser(): DemoUser | null { if (!role) return null; const p = state.users.find(u=>u.uid===ids[role!]); return {uid:ids[role],email:`${role}@example.invalid`,displayName:p?.displayName || labels[role],photoURL:placeholderImage}; }
export const auth = { get currentUser() { return currentUser(); } };
export const db = {};
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* in-memory fallback */ } for (const f of [...dataListeners]) f(); }
export function selectDemoRole(next: DemoRole) { if (!roles.includes(next)) throw new Error('Unknown demo role'); role=next; try { sessionStorage.setItem(SESSION,next); } catch {} for(const f of [...authListeners]) f(currentUser()); for(const f of [...dataListeners]) f(); }
export async function signOut(_auth: unknown) { role=null; try { sessionStorage.removeItem(SESSION); } catch {} for(const f of [...authListeners]) f(null); for(const f of [...dataListeners]) f(); }
export function onAuthStateChanged(_auth: unknown, callback: (user: DemoUser | null)=>void) { authListeners.add(callback); callback(currentUser()); return ()=>{authListeners.delete(callback);}; }
export function resetDemo() { if(role!=='admin') throw new Error('Select demo administrator first'); state=fixtures(); save(); }
export function clearDemo() { if(role!=='admin') throw new Error('Select demo administrator first'); state={...fixtures(),products:[],orders:[],reviews:[]}; save(); }
export function serverTimestamp() { return new Date().toISOString(); }
type Table = keyof State;
type Filter = { field: string; op: string; value?: any };
type Ref = { table: Table; id?: string; productId?: string; filters?: Filter[] };
export function collection(_db: unknown, table: string, productId?: string, child?: string): Ref { if(child==='reviews' && table==='products' && productId) return {table:'reviews',productId}; if(!['users','products','orders'].includes(table)) throw new Error('Unknown collection'); return {table:table as Table}; }
export function doc(_db: unknown, table: string, id: string): Ref { return {...collection(_db,table),id}; }
export function where(field:string,op:string,value:any):Filter {return {field,op,value};}
export function orderBy(field:string,direction='asc'):Filter {return {field,op:'sort',value:direction};}
export function query(ref:Ref,...filters:Filter[]):Ref {return {...ref,filters};}
function visible(ref:Ref): Row[] {
  const uid=currentUser()?.uid;
  let rows=state[ref.table].filter(r=>ref.table==='users' ? role==='admin'||r.uid===uid : ref.table==='orders' ? role==='admin'||r.userId===uid||(role==='seller'&&r.sellerIds?.includes(uid)) : true);
  if(ref.productId) rows=rows.filter(r=>r.productId===ref.productId);
  if(ref.id) rows=rows.filter(r=>r.id===ref.id);
  for(const f of ref.filters||[]) { if(f.op==='==') rows=rows.filter(r=>r[f.field]===f.value); else if(f.op==='array-contains') rows=rows.filter(r=>Array.isArray(r[f.field])&&r[f.field].includes(f.value)); else if(f.op==='sort') rows=[...rows].sort((a,b)=>String(a[f.field]||'').localeCompare(String(b[f.field]||''))*(f.value==='desc'?-1:1)); }
  // Sellers see only their line items; simulated order privacy, not a security boundary.
  if(ref.table==='orders'&&role==='seller') rows=rows.map(r=>{const items=r.items.filter((i:Row)=>i.sellerId===uid);return {...r,items,totalAmount:items.reduce((n:number,i:Row)=>n+i.price*i.quantity,0),phone:'DEMO',address:'Fictional address'};});
  return rows;
}
function snapshot(ref:Ref,row?:Row) {return {id:row?.id||ref.id||'',exists:()=>!!row,data:()=>structuredClone(row||{}),ref:{...ref,id:row?.id||ref.id}};}
export async function getDoc(ref:Ref) {return snapshot(ref,visible(ref)[0]);}
export function onSnapshot(ref:Ref, callback:(snap:any)=>void, onError?:(err:Error)=>void) { const run=()=>{try {const rows=visible(ref);callback(ref.id?snapshot(ref,rows[0]):{docs:rows.map(r=>snapshot(ref,r))});}catch(e){onError?.(e as Error);}};dataListeners.add(run);run();return ()=>{dataListeners.delete(run);}; }
function assertRole() {if(!role) throw new Error('Select a demo role first');}
function validProduct(row:Row) { if(typeof row.name!=='string'||!row.name.trim()||!Number.isFinite(row.price)||row.price<0) throw new Error('Valid product name and price required'); if(!Number.isInteger(row.stock??0)||(row.stock??0)<0) throw new Error('Invalid stock'); }
export async function addDoc(ref:Ref, value:Row) {
  assertRole(); const uid=currentUser()!.uid; const id=crypto.randomUUID(); let row={...value,id,createdAt:serverTimestamp()} as Row;
  if(ref.table==='products') {if(role!=='admin'&&role!=='seller') throw new Error('Select seller or admin');row={...row,sellerId:uid,stock:row.stock??20};validProduct(row);}
  else if(ref.table==='orders') {if(role!=='buyer') throw new Error('Select demo customer');if(!Array.isArray(value.items)||!value.items.length) throw new Error('Cart is empty');const quantities=new Map<string,number>();for(const item of value.items){if(!Number.isInteger(item.quantity)||item.quantity<=0) throw new Error('Invalid quantity');quantities.set(item.id,(quantities.get(item.id)||0)+item.quantity);}const items: Row[]=[...quantities].map(([id,quantity])=>{const p=state.products.find(p=>p.id===id);if(!p||quantity>p.stock) throw new Error('Product unavailable or insufficient stock');return {...p,quantity};});row={id,userId:uid,customerName:labels.buyer,phone:'DEMO',address:'Fictional address',items,sellerIds:[...new Set(items.map(i=>i.sellerId))],totalAmount:Math.round(items.reduce((n,i)=>n+i.price*i.quantity,0)*100)/100,status:'Pending',createdAt:serverTimestamp()};state.products=state.products.map(p=>({...p,stock:p.stock-(quantities.get(p.id)||0)}));}
  else if(ref.table==='reviews') {if(role!=='buyer'||!ref.productId||!state.products.some(p=>p.id===ref.productId)||!Number.isInteger(value.rating)||value.rating<1||value.rating>5||!String(value.comment||'').trim()) throw new Error('Valid customer review required');row={...row,productId:ref.productId,userId:uid,userName:labels.buyer,userPhoto:placeholderImage,comment:String(value.comment).slice(0,500)};}
  else throw new Error('Cannot create accounts in demo'); state[ref.table].push(row);save();return {id};
}
export async function updateDoc(ref:Ref,value:Row) {assertRole();const uid=currentUser()!.uid;const row=state[ref.table].find(r=>r.id===ref.id);if(!row) throw new Error('Record not found');let updated:Row;
  if(ref.table==='products'&&(role==='admin'||(role==='seller'&&row.sellerId===uid))) {updated={...row,...value,id:row.id,sellerId:row.sellerId};validProduct(updated);}
  else if(ref.table==='orders'&&(role==='admin'||(role==='seller'&&row.sellerIds.length===1&&row.sellerIds[0]===uid))) {if(!['Pending','Confirmed','Shipped','Delivered'].includes(value.status)) throw new Error('Invalid status');updated={...row,status:value.status,updatedAt:serverTimestamp()};}
  else if(ref.table==='users'&&row.uid===uid) {updated={...row,displayName:String(value.displayName||row.displayName).slice(0,80),avatarUrl:placeholderImage};}
  else throw new Error('Operation unavailable for this demo role');Object.assign(row,updated);save();}
export async function deleteDoc(ref:Ref) {assertRole();const row=state[ref.table].find(r=>r.id===ref.id);if(ref.table!=='products'||!row||!(role==='admin'||(role==='seller'&&row.sellerId===currentUser()?.uid))) throw new Error('Operation unavailable');state.products=state.products.filter(r=>r.id!==ref.id);save();}
export enum OperationType { CREATE='create',UPDATE='update',DELETE='delete',LIST='list',GET='get',WRITE='write' }
export function handleFirestoreError(error:unknown, _op:OperationType, _path:string) { console.warn('Demo operation:',error instanceof Error?error.message:'Failed'); }
