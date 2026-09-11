/**
 * Doplnění Map.prototype.getOrInsert / getOrInsertComputed (návrh ECMAScript
 * „upsert"), které používá pdf.js. Starší prohlížeče je ještě nemají.
 */
type MapLike<K, V> = { get(key: K): V | undefined; has(key: K): boolean; set(key: K, value: V): unknown }

function install(proto: MapLike<unknown, unknown> & Record<string, unknown>) {
  if (typeof proto.getOrInsert !== 'function') {
    Object.defineProperty(proto, 'getOrInsert', {
      configurable: true,
      writable: true,
      value: function (this: MapLike<unknown, unknown>, key: unknown, value: unknown) {
        if (this.has(key)) return this.get(key)
        this.set(key, value)
        return value
      },
    })
  }
  if (typeof proto.getOrInsertComputed !== 'function') {
    Object.defineProperty(proto, 'getOrInsertComputed', {
      configurable: true,
      writable: true,
      value: function (this: MapLike<unknown, unknown>, key: unknown, compute: (key: unknown) => unknown) {
        if (this.has(key)) return this.get(key)
        const value = compute(key)
        this.set(key, value)
        return value
      },
    })
  }
}

install(Map.prototype as unknown as MapLike<unknown, unknown> & Record<string, unknown>)
install(WeakMap.prototype as unknown as MapLike<unknown, unknown> & Record<string, unknown>)
