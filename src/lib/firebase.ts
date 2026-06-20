import { supabase } from './supabase';

const safeLocalStorage = {
  getItem: (key: string): string | null => {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  },
  setItem: (key: string, value: string): void => {
    try {
      localStorage.setItem(key, value);
    } catch (e) {}
  },
  removeItem: (key: string): void => {
    try {
      localStorage.removeItem(key);
    } catch (e) {}
  }
};

// -----------------------------------------------------------------------------
// Relational Database Mapping Configuration & Helpers
// -----------------------------------------------------------------------------
export const RELATIONAL_TABLES = ['products', 'customers', 'orders', 'warehouse_stock'];

export function toRelationalPayload(tableName: string, docId: string, tenantId: string | null, jsData: any) {
  const payload: any = {
    id: docId,
    tenant_id: tenantId || jsData.tenantId || 'tenant-vcomm-prod-01'
  };

  if (tableName === 'products') {
    payload.name = jsData.name || '';
    payload.description = jsData.description || null;
    payload.price = Number(jsData.price) || 0.00;
    payload.sku = jsData.sku || null;
    payload.category = jsData.category || null;
    payload.image_url = jsData.image || jsData.imageUrl || jsData.image_url || null;
    payload.created_at = jsData.createdAt || jsData.created_at || new Date().toISOString();
  } else if (tableName === 'customers') {
    payload.name = jsData.name || '';
    payload.email = jsData.email || null;
    payload.phone = jsData.phone || null;
    payload.address = jsData.address || null;
    payload.created_at = jsData.createdAt || jsData.created_at || new Date().toISOString();
  } else if (tableName === 'orders') {
    payload.customer_id = jsData.customerId || jsData.customer_id || null;
    payload.customer_name = jsData.customerName || jsData.customer_name || 'KHLE';
    payload.total = Number(jsData.total) || 0.00;
    payload.status = jsData.status || 'pending';
    payload.items = jsData.items || null;
    payload.created_at = jsData.createdAt || jsData.created_at || new Date().toISOString();
  } else if (tableName === 'warehouse_stock') {
    payload.store_id = jsData.storeId || jsData.store_id || null;
    payload.product_id = jsData.productId || jsData.materialId || jsData.product_id || null;
    payload.product_name = jsData.productName || jsData.materialName || jsData.product_name || null;
    payload.quantity = Number(jsData.quantity) || 0.00;
    payload.safety_stock = Number(jsData.safetyStock || jsData.safety_stock) || 0.00;
    payload.updated_at = jsData.updatedAt || jsData.updated_at || new Date().toISOString();
  }

  return payload;
}

export function fromRelationalRow(tableName: string, row: any) {
  if (!row) return row;
  
  const jsData: any = {
    id: row.id,
    tenantId: row.tenant_id
  };

  if (tableName === 'products') {
    jsData.name = row.name;
    jsData.description = row.description;
    jsData.price = Number(row.price);
    jsData.sku = row.sku;
    jsData.category = row.category;
    jsData.imageUrl = row.image_url;
    jsData.image = row.image_url;
    jsData.createdAt = row.created_at;
  } else if (tableName === 'customers') {
    jsData.name = row.name;
    jsData.email = row.email;
    jsData.phone = row.phone;
    jsData.address = row.address;
    jsData.createdAt = row.created_at;
  } else if (tableName === 'orders') {
    jsData.customerId = row.customer_id;
    jsData.customerName = row.customer_name;
    jsData.total = Number(row.total);
    jsData.status = row.status;
    jsData.items = row.items;
    jsData.createdAt = row.created_at;
  } else if (tableName === 'warehouse_stock') {
    jsData.storeId = row.store_id;
    jsData.productId = row.product_id;
    jsData.materialId = row.product_id;
    jsData.productName = row.product_name;
    jsData.materialName = row.product_name;
    jsData.quantity = Number(row.quantity);
    jsData.safetyStock = Number(row.safety_stock);
    jsData.updatedAt = row.updated_at;
  }

  return jsData;
}

// -----------------------------------------------------------------------------
// Firestore Timestamp Compatibility Class
// -----------------------------------------------------------------------------
export class Timestamp {
  seconds: number;
  nanoseconds: number;

  constructor(seconds: number, nanoseconds: number) {
    this.seconds = seconds;
    this.nanoseconds = nanoseconds;
  }

  toDate(): Date {
    return new Date(this.seconds * 1000 + this.nanoseconds / 1000000);
  }

  toMillis(): number {
    return this.seconds * 1000 + this.nanoseconds / 1000000;
  }

  toISOString(): string {
    return this.toDate().toISOString();
  }

  static now(): Timestamp {
    const ms = Date.now();
    return new Timestamp(Math.floor(ms / 1000), (ms % 1000) * 1000000);
  }

  static fromMillis(ms: number): Timestamp {
    return new Timestamp(Math.floor(ms / 1000), (ms % 1000) * 1000000);
  }

  static fromDate(date: Date): Timestamp {
    const ms = date.getTime();
    return new Timestamp(Math.floor(ms / 1000), (ms % 1000) * 1000000);
  }
}

function deserializeTimestamps(obj: any): any {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj === 'string') {
    const isoDateRx = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;
    if (isoDateRx.test(obj)) {
      const date = new Date(obj);
      if (!isNaN(date.getTime())) {
        return Timestamp.fromDate(date);
      }
    }
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map(deserializeTimestamps);
  }
  if (typeof obj === 'object') {
    const res: any = {};
    for (const key of Object.keys(obj)) {
      res[key] = deserializeTimestamps(obj[key]);
    }
    return res;
  }
  return obj;
}

function serializeTimestamps(obj: any): any {
  if (obj === null || obj === undefined) return obj;
  if (obj instanceof Timestamp) {
    return obj.toDate().toISOString();
  }
  if (obj instanceof Date) {
    return obj.toISOString();
  }
  if (obj && typeof obj === 'object') {
    if (obj._methodName === 'serverTimestamp') {
      return new Date().toISOString();
    }
    if (Array.isArray(obj)) {
      return obj.map(serializeTimestamps);
    }
    const res: any = {};
    for (const key of Object.keys(obj)) {
      res[key] = serializeTimestamps(obj[key]);
    }
    return res;
  }
  return obj;
}

// -----------------------------------------------------------------------------
// Database Query Interface and References
// -----------------------------------------------------------------------------
export interface QueryConstraint {
  type: 'where' | 'orderBy' | 'limit' | 'range' | 'ilike' | 'search';
  field?: string;
  op?: string;
  value?: any;
  direction?: 'asc' | 'desc';
}

export class SupabaseCollectionRef {
  tableName: string;
  tenantId?: string;

  constructor(tableName: string, tenantId?: string) {
    this.tableName = tableName;
    this.tenantId = tenantId;
  }

  get path(): string {
    return this.tenantId ? `tenants/${this.tenantId}/${this.tableName}` : this.tableName;
  }
}

export class SupabaseDocRef {
  tableName: string;
  id: string;
  tenantId?: string;

  constructor(tableName: string, id: string, tenantId?: string) {
    this.tableName = tableName;
    this.id = id;
    this.tenantId = tenantId;
  }

  get path(): string {
    return this.tenantId ? `tenants/${this.tenantId}/${this.tableName}/${this.id}` : `${this.tableName}/${this.id}`;
  }
}

export class SupabaseQuery {
  collectionRef: SupabaseCollectionRef;
  constraints: QueryConstraint[];

  constructor(collectionRef: SupabaseCollectionRef, constraints: QueryConstraint[]) {
    this.collectionRef = collectionRef;
    this.constraints = constraints;
  }

  get tableName(): string {
    return this.collectionRef.tableName;
  }

  get path(): string {
    return this.collectionRef.path;
  }
}

export const db = {
  __isSupabaseDummy: true
};

// -----------------------------------------------------------------------------
// Firebase Firestore Methods mapped to Supabase
// -----------------------------------------------------------------------------
export const doc = (dbRef: any, pathOrCollection: any, ...segments: string[]): SupabaseDocRef => {
  if (typeof pathOrCollection === 'string') {
    const table = pathOrCollection;
    const id = segments[0];
    return new SupabaseDocRef(table, id);
  } else if (pathOrCollection instanceof SupabaseCollectionRef) {
    return new SupabaseDocRef(pathOrCollection.tableName, segments[0], pathOrCollection.tenantId);
  }
  throw new Error('[SupabaseAdapter] doc() received invalid arguments');
};

export const collection = (dbRef: any, path: string, ...segments: string[]): SupabaseCollectionRef => {
  // Subcollection nesting support: mapping tenants/{id}/audit_logs to tenant_audit_logs
  if (path === 'tenants' && segments.length === 2 && segments[1] === 'audit_logs') {
    return new SupabaseCollectionRef('tenant_audit_logs', segments[0]);
  }
  // eCommerce subcollections
  if (path === 'users' && segments.length === 2) {
    if (segments[1] === 'bank_accounts') {
      return new SupabaseCollectionRef('user_bank_accounts', segments[0]);
    }
    if (segments[1] === 'addresses') {
      return new SupabaseCollectionRef('user_addresses', segments[0]);
    }
  }
  return new SupabaseCollectionRef(path);
};

export const query = (colRef: SupabaseCollectionRef, ...constraints: QueryConstraint[]): SupabaseQuery => {
  return new SupabaseQuery(colRef, constraints);
};

export const where = (field: string, op: string, value: any): QueryConstraint => {
  return { type: 'where', field, op, value };
};

export const orderBy = (field: string, direction: 'asc' | 'desc' = 'asc'): QueryConstraint => {
  return { type: 'orderBy', field, direction };
};

export const limit = (value: number): QueryConstraint => {
  return { type: 'limit', value };
};

export const range = (from: number, to: number): QueryConstraint => {
  return { type: 'range', field: from.toString(), value: to };
};

export const ilike = (field: string, value: string): QueryConstraint => {
  return { type: 'ilike', field, value };
};

export const search = (queryText: string, fields: string[]): QueryConstraint => {
  return { type: 'search', field: fields.join(','), value: queryText };
};

export const arrayUnion = (...elements: any[]) => {
  return {
    _methodName: 'arrayUnion',
    elements
  };
};

export const serverTimestamp = () => {
  return {
    _methodName: 'serverTimestamp'
  };
};

async function executeQuery(q: SupabaseQuery | SupabaseCollectionRef) {
  const tableName = q instanceof SupabaseCollectionRef ? q.tableName : q.tableName;
  let builder = supabase.from(tableName).select('*', { count: 'exact' });

  const constraints = q instanceof SupabaseQuery ? q.constraints : [];
  const tenantId = q instanceof SupabaseCollectionRef ? q.tenantId : q.collectionRef.tenantId;

  if (tenantId) {
    builder = builder.eq('tenant_id', tenantId);
  }

  for (const c of constraints) {
    if (c.type === 'where') {
      const field = c.field!;
      const op = c.op!;
      const value = c.value;

      let targetColumn = `data->>${field}`;
      if (field === 'id') {
        targetColumn = 'id';
      } else if (field === 'tenantId') {
        targetColumn = 'tenant_id';
      } else if (field === 'userId') {
        targetColumn = `data->>${field}`;
      } else if (RELATIONAL_TABLES.includes(tableName)) {
        if (field === 'storeId') targetColumn = 'store_id';
        else if (field === 'customerId') targetColumn = 'customer_id';
        else if (field === 'customerName') targetColumn = 'customer_name';
        else if (field === 'productId' || field === 'materialId') targetColumn = 'product_id';
        else if (field === 'productName' || field === 'materialName') targetColumn = 'product_name';
        else if (field === 'safetyStock') targetColumn = 'safety_stock';
        else if (field === 'imageUrl') targetColumn = 'image_url';
        else if (field === 'createdAt') targetColumn = 'created_at';
        else if (field === 'updatedAt') targetColumn = 'updated_at';
        else {
          targetColumn = field;
        }
      }

      if (op === '==' || op === '===') {
        builder = builder.eq(targetColumn, value);
      } else if (op === '>') {
        builder = builder.gt(targetColumn, value);
      } else if (op === '>=') {
        builder = builder.gte(targetColumn, value);
      } else if (op === '<') {
        builder = builder.lt(targetColumn, value);
      } else if (op === '<=') {
        builder = builder.lte(targetColumn, value);
      } else if (op === 'in') {
        builder = builder.in(targetColumn, value);
      } else if (op === 'array-contains') {
        if (RELATIONAL_TABLES.includes(tableName)) {
          builder = builder.contains(targetColumn, [value]);
        } else {
          builder = builder.contains(`data->${field}`, [value]);
        }
      }
    } else if (c.type === 'orderBy') {
      const field = c.field!;
      const ascending = c.direction === 'asc';
      if (field === 'id') {
        builder = builder.order('id', { ascending });
      } else if (field === 'created_at' || field === 'createdAt' || field === 'timestamp') {
        builder = builder.order('created_at', { ascending });
      } else {
        let orderCol = `data->>${field}`;
        if (RELATIONAL_TABLES.includes(tableName)) {
          if (field === 'storeId') orderCol = 'store_id';
          else if (field === 'customerId') orderCol = 'customer_id';
          else if (field === 'customerName') orderCol = 'customer_name';
          else if (field === 'productId' || field === 'materialId') orderCol = 'product_id';
          else if (field === 'productName' || field === 'materialName') orderCol = 'product_name';
          else if (field === 'safetyStock') orderCol = 'safety_stock';
          else if (field === 'imageUrl') orderCol = 'image_url';
          else if (field === 'createdAt') orderCol = 'created_at';
          else if (field === 'updatedAt') orderCol = 'updated_at';
          else orderCol = field;
        }
        builder = builder.order(orderCol, { ascending });
      }
    } else if (c.type === 'limit') {
      builder = builder.limit(c.value!);
    } else if (c.type === 'range') {
      const from = parseInt(c.field!);
      const to = c.value as number;
      builder = builder.range(from, to);
    }
  }

  const { data, error, count } = await builder;
  if (error) {
    console.error(`[SupabaseAdapter] executeQuery failed for table ${tableName}:`, error);
    throw error;
  }
  return { data: data || [], count: count || 0 };
}

export const getDoc = async (docRef: SupabaseDocRef): Promise<any> => {
  const cacheKey = `fs_cache_doc_${docRef.path}`;
  try {
    const { data, error } = await supabase
      .from(docRef.tableName)
      .select('*')
      .eq('id', docRef.id)
      .maybeSingle();

    if (error) throw error;

    const exists = !!data;
    let docData = null;
    if (exists) {
      if (RELATIONAL_TABLES.includes(docRef.tableName)) {
        docData = fromRelationalRow(docRef.tableName, data);
      } else {
        docData = data.data;
      }
    }

    if (exists) {
      safeLocalStorage.setItem(cacheKey, JSON.stringify({ exists, data: docData }));
    }

    return {
      exists: () => exists,
      data: () => deserializeTimestamps(docData),
      id: docRef.id,
      ref: docRef
    };
  } catch (error: any) {
    console.warn(`[SupabaseAdapter] getDoc failed or timed out:`, error.message || error);
    const cached = safeLocalStorage.getItem(cacheKey);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        return {
          exists: () => parsed.exists,
          data: () => deserializeTimestamps(parsed.data),
          id: docRef.id,
          ref: docRef
        };
      } catch (e) {}
    }
    return {
      exists: () => false,
      data: () => undefined,
      id: docRef.id,
      ref: docRef
    };
  }
};

export const getDocFromServer = getDoc;

export const getDocs = async (queryRef: SupabaseQuery | SupabaseCollectionRef): Promise<any> => {
  const cacheKey = `fs_cache_docs_${queryRef.path}`;
  try {
    const { data: rows, count } = await executeQuery(queryRef);
    const docs = rows.map((row) => {
      const rawData = RELATIONAL_TABLES.includes(queryRef.tableName)
        ? fromRelationalRow(queryRef.tableName, row)
        : row.data;
      const data = deserializeTimestamps(rawData);
      return {
        id: row.id,
        data: () => data,
        exists: () => true
      };
    });

    const cachedRows = rows.map(r => {
      const rowData = RELATIONAL_TABLES.includes(queryRef.tableName)
        ? fromRelationalRow(queryRef.tableName, r)
        : r.data;
      return { id: r.id, data: rowData };
    });
    safeLocalStorage.setItem(cacheKey, JSON.stringify(cachedRows));

    return {
      docs,
      empty: docs.length === 0,
      size: docs.length,
      count,
      forEach: (cb: any) => docs.forEach(cb)
    };
  } catch (error: any) {
    console.warn(`[SupabaseAdapter] getDocs failed:`, error.message || error);
    const cached = safeLocalStorage.getItem(cacheKey);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        const docs = parsed.map((item: any) => ({
          id: item.id,
          data: () => deserializeTimestamps(item.data),
          exists: () => true
        }));
        return {
          docs,
          empty: docs.length === 0,
          size: docs.length,
          count: docs.length,
          forEach: (cb: any) => docs.forEach(cb)
        };
      } catch (e) {}
    }
    return {
      docs: [],
      empty: true,
      size: 0,
      count: 0,
      forEach: () => {}
    };
  }
};

export const setDoc = async (docRef: SupabaseDocRef, data: any, options?: any): Promise<any> => {
  const cacheKey = `fs_cache_doc_${docRef.path}`;
  try {
    const serializedData = serializeTimestamps(data);
    const tenantId = docRef.tenantId || data.tenantId || null;

    const dbPayload = RELATIONAL_TABLES.includes(docRef.tableName)
      ? toRelationalPayload(docRef.tableName, docRef.id, tenantId, serializedData)
      : {
          id: docRef.id,
          tenant_id: tenantId || 'tenant-vcomm-prod-01',
          data: serializedData,
          updated_at: new Date().toISOString()
        };

    safeLocalStorage.setItem(cacheKey, JSON.stringify({ exists: true, data: serializedData }));

    const { error } = await supabase
      .from(docRef.tableName)
      .upsert(dbPayload);

    if (error) throw error;
    return true;
  } catch (error: any) {
    console.warn(`[SupabaseAdapter] setDoc failed:`, error.message || error);
    throw error;
  }
};

export const updateDoc = async (docRef: SupabaseDocRef, data: any): Promise<any> => {
  const cacheKey = `fs_cache_doc_${docRef.path}`;
  try {
    const cached = safeLocalStorage.getItem(cacheKey);
    let currentData: any = {};
    if (cached) {
      try { currentData = JSON.parse(cached).data; } catch (e) {}
    } else {
      const selectFields = RELATIONAL_TABLES.includes(docRef.tableName) ? '*' : 'data';
      const { data: row } = await supabase
        .from(docRef.tableName)
        .select(selectFields)
        .eq('id', docRef.id)
        .maybeSingle();
      if (row) {
        currentData = RELATIONAL_TABLES.includes(docRef.tableName)
          ? fromRelationalRow(docRef.tableName, row)
          : row.data;
      }
    }

    const mergedData = { ...currentData };
    for (const key of Object.keys(data)) {
      const val = data[key];
      if (val && typeof val === 'object' && val._methodName === 'arrayUnion') {
        const currentArray = Array.isArray(mergedData[key]) ? mergedData[key] : [];
        const newItems = serializeTimestamps(val.elements);
        const updatedArray = [...currentArray];
        for (const item of newItems) {
          if (!updatedArray.includes(item)) {
            updatedArray.push(item);
          }
        }
        mergedData[key] = updatedArray;
      } else {
        mergedData[key] = serializeTimestamps(val);
      }
    }

    const tenantId = docRef.tenantId || mergedData.tenantId || null;

    const dbPayload = RELATIONAL_TABLES.includes(docRef.tableName)
      ? toRelationalPayload(docRef.tableName, docRef.id, tenantId, mergedData)
      : {
          id: docRef.id,
          tenant_id: tenantId || 'tenant-vcomm-prod-01',
          data: mergedData,
          updated_at: new Date().toISOString()
        };

    safeLocalStorage.setItem(cacheKey, JSON.stringify({ exists: true, data: mergedData }));

    const { error } = await supabase
      .from(docRef.tableName)
      .upsert(dbPayload);

    if (error) throw error;
    return true;
  } catch (error: any) {
    console.warn(`[SupabaseAdapter] updateDoc failed:`, error.message || error);
    throw error;
  }
};

export const addDoc = async (colRef: SupabaseCollectionRef, data: any): Promise<any> => {
  try {
    const id = data.id || `doc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const docRef = new SupabaseDocRef(colRef.tableName, id, colRef.tenantId);
    await setDoc(docRef, { id, ...data });
    return docRef;
  } catch (error: any) {
    console.warn(`[SupabaseAdapter] addDoc failed:`, error.message || error);
    return {
      id: `mock-id-${Date.now()}`,
      path: `${colRef.tableName}/mock-id-${Date.now()}`
    };
  }
};

export const deleteDoc = async (docRef: SupabaseDocRef): Promise<any> => {
  const cacheKey = `fs_cache_doc_${docRef.path}`;
  try {
    safeLocalStorage.removeItem(cacheKey);
    const { error } = await supabase
      .from(docRef.tableName)
      .delete()
      .eq('id', docRef.id);
    if (error) throw error;
    return true;
  } catch (e) {
    console.warn('[SupabaseAdapter] deleteDoc failed:', e);
    return false;
  }
};

export const onSnapshot = (
  queryRef: SupabaseQuery | SupabaseCollectionRef, 
  nextOrObserver: any, 
  errorCallback?: any
) => {
  const next = typeof nextOrObserver === 'function' ? nextOrObserver : nextOrObserver.next;
  const errorHandler = typeof nextOrObserver === 'function' ? errorCallback : nextOrObserver.error;

  const cacheKey = `fs_cache_docs_${queryRef.path}`;

  const cached = safeLocalStorage.getItem(cacheKey);
  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      const docs = parsed.map((item: any) => ({
        id: item.id,
        data: () => deserializeTimestamps(item.data),
        exists: () => true
      }));
      setTimeout(() => {
        try {
          next({
            docs,
            empty: docs.length === 0,
            size: docs.length,
            forEach: (cb: any) => docs.forEach(cb)
          });
        } catch (e) {}
      }, 0);
    } catch (e) {}
  }

  getDocs(queryRef).then((snap) => {
    next(snap);
  }).catch((err) => {
    if (errorHandler) errorHandler(err);
  });

  const tableName = queryRef instanceof SupabaseCollectionRef ? queryRef.tableName : queryRef.collectionRef.tableName;

  const channel = supabase
    .channel(`realtime-${tableName}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: tableName }, async () => {
      try {
        const snap = await getDocs(queryRef);
        next(snap);
      } catch (err) {
        if (errorHandler) errorHandler(err);
      }
    })
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
};

export const handleFirestoreError = (error: any, operationType: string, path: string | null = null): never => {
  throw error;
};

// -----------------------------------------------------------------------------
// Authentication Compatibility Interface
// -----------------------------------------------------------------------------
export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  emailVerified: boolean;
  photoURL?: string | null;
}

let _currentUser: User | null = null;
const authStateCallbacks = new Set<(user: User | null) => void>();

supabase.auth.onAuthStateChange((event, session) => {
  if (session?.user) {
    _currentUser = {
      uid: session.user.id,
      email: session.user.email ?? null,
      displayName: session.user.user_metadata?.displayName ?? session.user.email ?? null,
      emailVerified: !!session.user.email_confirmed_at,
      photoURL: session.user.user_metadata?.avatar_url ?? null
    };
  } else {
    _currentUser = null;
  }
  for (const cb of authStateCallbacks) {
    cb(_currentUser);
  }
});

export const auth = {
  get currentUser() {
    return _currentUser;
  },
  signOut: async () => {
    await supabase.auth.signOut();
    _currentUser = null;
  }
};

export const onAuthStateChanged = (authObj: any, callback: (user: User | null) => void) => {
  callback(_currentUser);
  authStateCallbacks.add(callback);
  return () => {
    authStateCallbacks.delete(callback);
  };
};

export const signIn = async (authObj: any, email: string, password: any) => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    const customError = new Error(error.message) as any;
    customError.code = 'auth/invalid-credential';
    throw customError;
  }
  
  if (data.user) {
    _currentUser = {
      uid: data.user.id,
      email: data.user.email ?? null,
      displayName: data.user.user_metadata?.displayName ?? data.user.email ?? null,
      emailVerified: !!data.user.email_confirmed_at
    };
  }
  return { user: _currentUser };
};

export const createUser = async (authObj: any, email: string, password: any) => {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) {
    const customError = new Error(error.message) as any;
    if (error.message.includes('already registered') || error.message.includes('already exists')) {
      customError.code = 'auth/email-already-in-use';
    } else {
      customError.code = 'auth/weak-password';
    }
    throw customError;
  }
  
  const createdUser = data.user ? {
    uid: data.user.id,
    email: data.user.email ?? null,
    displayName: data.user.user_metadata?.displayName ?? data.user.email ?? null,
    emailVerified: !!data.user.email_confirmed_at
  } : null;
  
  return { user: createdUser };
};

export const logout = () => auth.signOut();

export class GoogleAuthProvider {
  addScope(scope: string) {}
  static credentialFromResult(result: any) {
    return {
      accessToken: 'mock-google-access-token-12345'
    };
  }
}

export const googleProvider = new GoogleAuthProvider();

export const signInWithPopup = async (authObj: any, providerObj: any) => {
  const { data, error } = await supabase.auth.signInWithOAuth({ provider: 'google' });
  if (error) throw error;
  return {
    user: {
      email: _currentUser?.email || 'admin@v-erp.com',
      uid: _currentUser?.uid || 'mock-google-uid'
    }
  };
};

export const signInWithGoogle = async () => {
  const { data, error } = await supabase.auth.signInWithOAuth({ provider: 'google' });
  if (error) throw error;
  return data;
};

export const getAuth = () => auth;

// -----------------------------------------------------------------------------
// Batch Writing Compatibility
// -----------------------------------------------------------------------------
export class SupabaseWriteBatch {
  operations: Array<{ type: 'set' | 'update' | 'delete', ref: SupabaseDocRef, data?: any }> = [];
  
  set(docRef: SupabaseDocRef, data: any) {
    this.operations.push({ type: 'set', ref: docRef, data });
    return this;
  }
  
  update(docRef: SupabaseDocRef, data: any) {
    this.operations.push({ type: 'update', ref: docRef, data });
    return this;
  }
  
  delete(docRef: SupabaseDocRef) {
    this.operations.push({ type: 'delete', ref: docRef });
    return this;
  }
  
  async commit() {
    for (const op of this.operations) {
      if (op.type === 'set') {
        await setDoc(op.ref, op.data);
      } else if (op.type === 'update') {
        await updateDoc(op.ref, op.data);
      } else if (op.type === 'delete') {
        await deleteDoc(op.ref);
      }
    }
  }
}

export const writeBatch = (db: any) => new SupabaseWriteBatch();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export const sendEmailVerification = async (user: any) => {
  if (user && user.email) {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: user.email
    });
    if (error) throw error;
  }
  return true;
};

export const loginWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user as any;
    
    if (user) {
      const userRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userRef);
      
      if (!userDoc.exists()) {
        await setDoc(userRef, {
          userId: user.uid,
          displayName: user.displayName || 'User',
          email: user.email || '',
          role: 'user',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });

        try {
          const { supabase } = await import('./supabase');
          const supabaseUserData = {
            id: user.uid,
            tenant_id: 'tenant-vcomm-prod-01',
            data: {
              userId: user.uid,
              displayName: user.displayName || 'User',
              email: user.email || '',
              role: 'user',
              status: 'active',
              points: 0,
              walletBalance: 0
            },
            updated_at: new Date().toISOString()
          };
          await supabase.from('users').insert(supabaseUserData);
          console.log("Successfully replicated Google sign-up to Supabase");
        } catch (sbErr) {
          console.error("Failed to sync Google user to Supabase:", sbErr);
        }
      }
    }
  } catch (error) {
    console.error("Login failed", error);
  }
};



