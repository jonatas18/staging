let wasm_bindgen = (function(exports) {
    let script_src;
    if (typeof document !== 'undefined' && document.currentScript !== null) {
        script_src = new URL(document.currentScript.src, location.href).toString();
    }

    /**
     * Nota de bufferbloat (A+ ate F) a partir do aumento em milissegundos.
     * @param {number} increase_ms
     * @returns {string}
     */
    function bloat_grade(increase_ms) {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.bloat_grade(increase_ms);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    exports.bloat_grade = bloat_grade;

    /**
     * Aumento de latencia sob carga de uma fase (download ou upload).
     * Devolve NaN se houver menos de 3 amostras; senao, no minimo 0.
     * @param {number} idle_med
     * @param {Float64Array | number[]} samples
     * @returns {number}
     */
    function bloat_increase(idle_med, samples) {
        const val2 = +idle_med;
        const ptr0 = passArrayF64ToWasm0(samples, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.bloat_increase(val2, ptr0, len0);
        return ret;
    }
    exports.bloat_increase = bloat_increase;

    /**
     * Coeficiente de variacao (desvio padrao / media).
     * Devolve NaN se houver menos de 3 amostras ou a media nao for positiva.
     * @param {Float64Array | number[]} values
     * @returns {number}
     */
    function cv(values) {
        const ptr0 = passArrayF64ToWasm0(values, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.cv(ptr0, len0);
        return ret;
    }
    exports.cv = cv;

    /**
     * Escala logaritmica do medidor (0..1) para um valor em Mbps.
     * @param {number} v
     * @returns {number}
     */
    function frac(v) {
        const ret = wasm.frac(v);
        return ret;
    }
    exports.frac = frac;

    /**
     * Jitter: variacao media absoluta entre medicoes consecutivas.
     * Devolve NaN se houver menos de 2 amostras.
     * @param {Float64Array | number[]} samples
     * @returns {number}
     */
    function jitter(samples) {
        const ptr0 = passArrayF64ToWasm0(samples, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.jitter(ptr0, len0);
        return ret;
    }
    exports.jitter = jitter;

    /**
     * Interpolacao linear 0..100 entre um valor bom e um ruim (usada na classificacao).
     * @param {number} v
     * @param {number} good
     * @param {number} bad
     * @returns {number}
     */
    function lin(v, good, bad) {
        const ret = wasm.lin(v, good, bad);
        return ret;
    }
    exports.lin = lin;

    /**
     * Normalizacao logaritmica 0..100 (usada na classificacao).
     * @param {number} v
     * @param {number} cap
     * @returns {number}
     */
    function logs(v, cap) {
        const ret = wasm.logs(v, cap);
        return ret;
    }
    exports.logs = logs;

    /**
     * Mediana de uma lista de numeros. Devolve NaN se a lista estiver vazia.
     * @param {Float64Array | number[]} values
     * @returns {number}
     */
    function median(values) {
        const ptr0 = passArrayF64ToWasm0(values, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.median(ptr0, len0);
        return ret;
    }
    exports.median = median;

    /**
     * Estabilidade de 0 a 100, a partir do coeficiente de variacao,
     * do jitter (ms) e da perda de pacotes (%).
     * @param {number} cv
     * @param {number} jit_ms
     * @param {number} loss_pct
     * @returns {number}
     */
    function stability(cv, jit_ms, loss_pct) {
        const ret = wasm.stability(cv, jit_ms, loss_pct);
        return ret;
    }
    exports.stability = stability;

    /**
     * Taxas por janelas de ~500 ms, descartando a aceleracao inicial.
     * `times`: milissegundos de cada marca; `bytes`: bytes acumulados de cada marca.
     * `from_ms`: ignora marcas antes deste instante (ex.: 1500 ms).
     * Devolve as taxas em Mbps.
     * @param {Float64Array | number[]} times
     * @param {Float64Array | number[]} bytes
     * @param {number} from_ms
     * @returns {Float64Array}
     */
    function window_rates(times, bytes, from_ms) {
        const val3 = +from_ms;
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passArrayF64ToWasm0(times, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passArrayF64ToWasm0(bytes, wasm.__wbindgen_malloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 8, 8); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 8, 8); }
            throw e;
        }
        const ret = wasm.window_rates(ptr0, len0, ptr1, len1, val3);
        var v4 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
        return v4;
    }
    exports.window_rates = window_rates;
    function __wbg_get_imports() {
        const import0 = {
            __proto__: null,
            __wbindgen_init_externref_table: function() {
                const table = wasm.__wbindgen_externrefs;
                table.set(0, undefined);
                table.set(1024, undefined);
                table.set(1025, null);
                table.set(1026, true);
                table.set(1027, false);
            },
        };
        return {
            __proto__: null,
            "./velocidade_calc_bg.js": import0,
        };
    }

    function getArrayF64FromWasm0(ptr, len) {
        ptr = ptr >>> 0;
        return getFloat64ArrayMemory0().subarray(ptr / 8, ptr / 8 + len);
    }

    let cachedFloat64ArrayMemory0 = null;
    function getFloat64ArrayMemory0() {
        if (cachedFloat64ArrayMemory0 === null || cachedFloat64ArrayMemory0.byteLength === 0) {
            cachedFloat64ArrayMemory0 = new Float64Array(wasm.memory.buffer);
        }
        return cachedFloat64ArrayMemory0;
    }

    function getStringFromWasm0(ptr, len) {
        ptr = ptr >>> 0;
        return decodeText(getUint8ArrayMemory0().subarray(ptr, ptr + len));
    }

    let cachedUint8ArrayMemory0 = null;
    function getUint8ArrayMemory0() {
        if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
            cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
        }
        return cachedUint8ArrayMemory0;
    }

    function passArrayF64ToWasm0(arg, malloc) {
        const ptr = malloc(arg.length * 8, 8) >>> 0;
        getFloat64ArrayMemory0().set(arg, ptr / 8);
        WASM_VECTOR_LEN = arg.length;
        return ptr;
    }

    let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
    cachedTextDecoder.decode();
    function decodeText(bytes) {
        return cachedTextDecoder.decode(bytes);
    }

    let WASM_VECTOR_LEN = 0;

    let wasmModule, wasmInstance, wasm;
    function __wbg_finalize_init(instance, module) {
        wasmInstance = instance;
        wasm = instance.exports;
        wasmModule = module;
        cachedFloat64ArrayMemory0 = null;
        cachedUint8ArrayMemory0 = null;
        wasm.__wbindgen_start();
        return wasm;
    }

    async function __wbg_load(module, imports) {
        if (typeof Response === 'function' && module instanceof Response) {
            if (!module.ok) {
                throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`);
            }

            if (typeof WebAssembly.instantiateStreaming === 'function') {
                try {
                    return await WebAssembly.instantiateStreaming(module, imports);
                } catch (e) {
                    const validResponse = expectedResponseType(module.type);

                    if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                        console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);

                    } else { throw e; }
                }
            }

            const bytes = await module.arrayBuffer();
            return await WebAssembly.instantiate(bytes, imports);
        } else {
            const instance = await WebAssembly.instantiate(module, imports);

            if (instance instanceof WebAssembly.Instance) {
                return { instance, module };
            } else {
                return instance;
            }
        }

        function expectedResponseType(type) {
            switch (type) {
                case 'basic': case 'cors': case 'default': return true;
            }
            return false;
        }
    }

    function initSync(module) {
        if (wasm !== undefined) return wasm;


        if (module !== undefined) {
            if (Object.getPrototypeOf(module) === Object.prototype) {
                ({module} = module)
            } else {
                console.warn('using deprecated parameters for `initSync()`; pass a single object instead')
            }
        }

        const imports = __wbg_get_imports();
        if (!(module instanceof WebAssembly.Module)) {
            module = new WebAssembly.Module(module);
        }
        const instance = new WebAssembly.Instance(module, imports);
        return __wbg_finalize_init(instance, module);
    }

    let __wbg_init_promise;
    async function __wbg_init(module_or_path) {
        if (wasm !== undefined) return wasm;
        if (__wbg_init_promise === undefined) {
            __wbg_init_promise = __wbg_init_once(module_or_path);
            __wbg_init_promise.catch(() => { __wbg_init_promise = undefined; });
        }
        return __wbg_init_promise;
    }

    async function __wbg_init_once(module_or_path) {

        if (module_or_path !== undefined) {
            if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
                ({module_or_path} = module_or_path)
            } else {
                console.warn('using deprecated parameters for the initialization function; pass a single object instead')
            }
        }

        if (module_or_path === undefined && script_src !== undefined) {
            module_or_path = script_src.replace(/\.js$/, "_bg.wasm");
        }
        const imports = __wbg_get_imports();

        if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
            module_or_path = fetch(module_or_path);
        }

        const { instance, module } = await __wbg_load(await module_or_path, imports);

        return __wbg_finalize_init(instance, module);
    }

    return Object.assign(__wbg_init, { initSync }, exports);
})({ __proto__: null });
